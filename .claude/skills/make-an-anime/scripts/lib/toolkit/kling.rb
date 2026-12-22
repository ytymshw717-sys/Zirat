require_relative "../workflow/kling_drafts"

module Toolkit
  class Kling
    def initialize(client: nil)
      @client = client
    end

    def client = @client ||= Fal::Client.new
    def reviews = @reviews ||= Workflow::KlingDrafts.new

    def draft(input_path, out)
      input = JSON.parse(File.read(input_path), symbolize_names: true)
      raise ArgumentError, "kling:draft only generates 480p previews" if input.key?(:resolution) && input[:resolution].to_s.downcase != "480p"
      result = Fal::Models::KlingImageToVideo.new(client: client).animate(**input, resolution: "480p")
      save(result, Fal::Models::KlingImageToVideo.endpoint, out)
    end

    def complete(receipt, out)
      data = reviews.receipt!(receipt)
      raise ArgumentError, "Keep the reviewed draft; choose a different output path" if File.expand_path(out) == File.expand_path(data.fetch("path")) || File.expand_path("#{out}.json") == File.expand_path(receipt)
      id = data.fetch("output").fetch("draft_id")
      reviews.check!(id) # Refuse before initializing a paid client.
      result = Fal::Models::KlingDraftToVideo.new(client: client).complete(draft_id: id)
      save(result, Fal::Models::KlingDraftToVideo.endpoint, out)
    end

    private

    def save(result, endpoint, out)
      out = File.expand_path(out)
      receipt = reviews.save_receipt(result, endpoint, out)
      client.download(result.output.fetch("video").fetch("url"), "#{out}.part")
      File.rename("#{out}.part", out)
      { path: out, manifest: receipt, request_id: result.request_id, draft_id: result.output["draft_id"],
        draft_expires_at: result.output["draft_expires_at"], review: endpoint == Fal::Models::KlingImageToVideo.endpoint ? "pending" : "upscaled" }
    end
  end
end
