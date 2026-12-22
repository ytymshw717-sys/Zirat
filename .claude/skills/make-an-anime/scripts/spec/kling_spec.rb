require_relative "spec_helper"

RSpec.describe "Kling drafts and individual review", :core do
  let(:client) { double("Fal client") }
  let(:output) { { "video" => { "url" => "https://fixture/video.mp4" }, "draft_id" => "draft-one", "draft_expires_at" => ((Time.now.to_f + 86_400) * 1000).to_i } }

  def generation(spec = {})
    Pipeline::VideoGeneration.new(project: double(generation: {}), spec: { "model" => "kling" }.merge(spec), client: client)
  end

  def receipt(id = "draft-one", expiry: output["draft_expires_at"])
    File.write("#{id}.mp4", "reviewable video")
    json("#{id}.json", endpoint: Fal::Models::KlingImageToVideo.endpoint, request_id: id,
      input: { resolution: "480p" }, output: output.merge("draft_id" => id, "draft_expires_at" => expiry),
      path: File.expand_path("#{id}.mp4"), created_at: Time.now.iso8601)
    "#{id}.json"
  end

  it "routes to Kling at 480p with integer duration and retains the conversion ID and expiry" do
    expect(client).to receive(:run).with(Fal::Models::KlingImageToVideo.endpoint,
      { resolution: "480p", duration: 4, enable_safety_checker: true, prompt: "move", start_image_url: "image", end_image_url: "end" }).and_return(["request", output])
    g = generation
    result = g.generate(prompt: "move", image_url: "image", end_image_url: "end", duration: 3.2)
    expect(g.seconds(1)).to eq(3)
    expect(g.metadata(result)).to include(draft_id: "draft-one", draft_expires_at: output["draft_expires_at"])
  end

  it "refuses unsupported inputs before any paid call" do
    expect(client).not_to receive(:run)
    adapter = Fal::Models::KlingImageToVideo.new(client: client)
    [0, -1, 45.1, Float::INFINITY].each do |duration|
      expect { adapter.animate(start_image_url: "image", duration: duration) }.to raise_error(ArgumentError, /duration/)
    end
    expect { adapter.animate(start_image_url: "image", resolution: "720p") }.to raise_error(ArgumentError, /resolution/)
    expect { adapter.animate(prompt: "move") }.to raise_error(ArgumentError, /requires a start/)
    expect { adapter.animate(start_image_url: "image", draft: true) }.to raise_error(ArgumentError, /unsupported/)
    expect { generation.generate(audio_url: "voice") }.to raise_error(ArgumentError, /reference audio/)
    expect { generation.generate(seed: 1) }.to raise_error(ArgumentError, /seed/)
    expect { generation("mode" => "reference") }.to raise_error(ArgumentError, /Reference options/)
  end

  it "saves a reviewable receipt and downloads drafts without calling the upscale endpoint" do
    with_workspace do
      json("input.json", prompt: "move", start_image_url: "image", duration: 10)
      expect(client).to receive(:run).with(Fal::Models::KlingImageToVideo.endpoint, hash_including(resolution: "480p")).and_return(["request", output])
      expect(client).to receive(:download) { |_, path| File.write(path, "draft video") }
      result = Toolkit::Kling.new(client: client).draft("input.json", "output/draft.mp4")
      expect(result).to include(review: "pending", draft_id: "draft-one")
      expect(JSON.parse(File.read(result[:manifest]))).to include("output" => output)
      expect(File.read(result[:path])).to eq("draft video")
      expect { Toolkit::Kling.new(client: client).complete(result[:manifest], "output/full.mp4") }.to raise_error(ArgumentError, /Yes review/)
    end
  end

  it "converts exactly the approved draft, independently of the other two decisions" do
    with_workspace do
      reviews = Workflow::KlingDrafts.new
      one, two, three = %w[draft-one draft-two draft-three].map { |id| receipt(id) }
      reviews.decide!(one, "yes", note: "User: 1 yes")
      reviews.decide!(two, "no", note: "User: 2 no")
      expect(client).to receive(:run).once.with(Fal::Models::KlingDraftToVideo.endpoint, { draft_id: "draft-one" }).and_return(["full", { "video" => output["video"] }])
      expect(client).to receive(:download) { |_, path| File.write(path, "1080p video") }
      result = Toolkit::Kling.new(client: client).complete(one, "full.mp4")
      expect(result[:review]).to eq("upscaled")
      expect(File.read("draft-one.mp4")).to eq("reviewable video")
      expect { Toolkit::Kling.new(client: client).complete(two, "two-full.mp4") }.to raise_error(ArgumentError, /rejected/)
      expect { Toolkit::Kling.new(client: client).complete(three, "three-full.mp4") }.to raise_error(ArgumentError, /Yes review/)
    end
  end

  it "rejects stale approvals, expired drafts, missing video and attempts to overwrite the reviewed video" do
    with_workspace do
      reviews = Workflow::KlingDrafts.new
      path = receipt
      expect { reviews.decide!(path, "maybe", note: "maybe") }.to raise_error(ArgumentError, /yes or no/)
      expect { reviews.decide!(path, "yes", note: "") }.to raise_error(ArgumentError, /NOTE/)
      reviews.decide!(path, "yes", note: "yes")
      expect { Toolkit::Kling.new(client: client).complete(path, "draft-one.mp4") }.to raise_error(ArgumentError, /different output/)
      File.write("draft-one.mp4", "replacement")
      expect { reviews.check!("draft-one") }.to raise_error(ArgumentError, /video changed/)
      reviews.decide!(path, "yes", note: "reviewed replacement")
      File.write(path, File.read(path) + "\n")
      expect { reviews.check!("draft-one") }.to raise_error(ArgumentError, /receipt changed/)
      expired = receipt("expired", expiry: (Time.now.to_f - 1) * 1000)
      reviews.decide!(expired, "yes", note: "yes")
      expect { reviews.check!("expired") }.to raise_error(ArgumentError, /expired/)
      File.delete("expired.mp4")
      expect { reviews.decide!(expired, "yes", note: "yes") }.to raise_error(ArgumentError, /Download and review/)
      expect(client).not_to receive(:run)
      expect { generation("draft_id" => "unreviewed").generate }.to raise_error(ArgumentError, /Yes review/)
    end
  end

  it "allows revoking a Yes with No and preserves decisions when resuming the same download" do
    with_workspace do
      result = Fal::Models::Base::Result.new(request_id: "request", input: { resolution: "480p" }, output: output)
      File.write("draft.mp4", "draft video")
      reviews = Workflow::KlingDrafts.new
      path = reviews.save_receipt(result, Fal::Models::KlingImageToVideo.endpoint, "draft.mp4")
      reviews.decide!(path, "yes", note: "yes")
      reviews.save_receipt(result, Fal::Models::KlingImageToVideo.endpoint, "draft.mp4")
      expect(reviews.check!("draft-one")).to eq(true)
      reviews.decide!(path, "no", note: "actually no")
      expect { reviews.check!("draft-one") }.to raise_error(ArgumentError, /rejected/)
    end
  end

  it "registers both endpoint schemas and exposes paid tasks through MCP" do
    require_relative "../lib/toolkit/mcp_server"
    expect(Toolkit::Operations.new.endpoints).to include(Fal::Models::KlingImageToVideo.endpoint, Fal::Models::KlingDraftToVideo.endpoint)
    expect(Toolkit::CredentialTasks::TASKS).to include("kling:draft", "kling:complete")
  end

  it "validates inherited draft IDs and converts through the timeline adapter using only the approved ID" do
    project = double(generation: { video: { draft_id: "draft-one" } })
    expect { Pipeline::VideoGeneration.new(project: project, client: client) }.to raise_error(ArgumentError, /draft_id requires/)
    with_workspace do
      Workflow::KlingDrafts.new.decide!(receipt, "yes", note: "User: yes to this draft")
      allow(project).to receive(:generation).and_return(video: { model: "kling", draft_id: "draft-one" })
      expect(client).to receive(:run).with(Fal::Models::KlingDraftToVideo.endpoint, { draft_id: "draft-one" }).and_return(["full", { "video" => output["video"] }])
      g = Pipeline::VideoGeneration.new(project: project, client: client)
      expect(g.completion?).to be(true)
      expect(g.generate.request_id).to eq("full")
    end
  end

  it "retains the draft receipt and expiry when recutting a cached character clip" do
    with_workspace do
      ENV["RECUT"] = "1"
      raw = File.expand_path("cached.mp4")
      File.write(raw, "cached video")
      cached = { "url" => "fixture://video", "draft_id" => "draft-one", "draft_expires_at" => output["draft_expires_at"], "draft_receipt" => "cached.mp4.json" }
      project = double("project")
      allow(project).to receive(:[]).with(:clips).and_return("items" => { "hero" => cached })
      allow(project).to receive(:path).with("04_clip_hero.mp4").and_return(raw)
      expect(client).not_to receive(:run)
      path, meta = Pipeline::Steps::Clips.new(project: project, client: client).send(:source_for, "hero", {})
      expect(path).to eq(raw)
      expect(meta).to include(draft_id: "draft-one", draft_receipt: "cached.mp4.json", draft_expires_at: output["draft_expires_at"])
    end
  end
end

RSpec.describe "Kling draft media", :media do
  it "keeps the actual 480p file reviewable and emits a receipt from a timeline shot" do
    with_workspace do |dir|
      stub_const("Pipeline::ROOT", dir)
      stub_const("Pipeline::GENERATIONS", "kling" => { frames: 72, steps: [Pipeline::Steps::Shots], video: { model: "kling" } })
      project = Pipeline::Project.new("kling")
      project.record(:keyframes, items: { start: { url: "https://fixture/start.png" } })
      source = ff.still_video(File.join(dir, "source.mp4"), frames: 72, w: 848, h: 480)
      client = double("Fal client")
      expect(client).to receive(:run).with(Fal::Models::KlingImageToVideo.endpoint,
        hash_including(duration: 3, resolution: "480p", start_image_url: "https://fixture/start.png", prompt: "waves\n\nCamera: locked"))
        .and_return(["request", { "video" => { "url" => "fixture://video" }, "draft_id" => "draft-media", "draft_expires_at" => (Time.now.to_f + 86_400) * 1000 }])
      allow(client).to receive(:download) { |_, path| FileUtils.cp(source, path); path }
      item = Pipeline::Steps::Shots.new(project: project, client: client).generate("wave", { "image" => "start", "frames" => 72, "prompt" => "waves", "camera" => "locked" })
      expect(ff.summary(item[:path])).to include(duration: 3.0, video: hash_including(h: 480, frames: 72))
      expect(JSON.parse(File.read(item[:draft_receipt])).dig("output", "draft_id")).to eq("draft-media")
      Workflow::KlingDrafts.new.decide!(item[:draft_receipt], "no", note: "Synthetic rejection")
      expect { Toolkit::Kling.new(client: client).complete(item[:draft_receipt], "full.mp4") }.to raise_error(ArgumentError, /rejected/)
    end
  end
end
