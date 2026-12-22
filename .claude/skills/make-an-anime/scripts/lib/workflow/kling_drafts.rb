require "json"
require "digest"
require "fileutils"
require "time"

module Workflow
  # Review decisions belong to an exact provider draft, never to a whole plan.
  class KlingDrafts
    def initialize(root: Dir.pwd)
      @root = File.expand_path(root)
    end

    def decision_path(id)
      File.join(@root, "config/kling-reviews", "#{Digest::SHA256.hexdigest(id)}.json")
    end

    def save_receipt(result, endpoint, video)
      video = File.expand_path(video)
      path = "#{video}.json"
      created = Time.now.iso8601
      if File.file?(path)
        old = JSON.parse(File.read(path))
        created = old["created_at"] if old["request_id"] == result.request_id
      end
      write(path, { endpoint: endpoint, request_id: result.request_id, input: result.input, output: result.output,
        path: video, created_at: created })
      path
    end

    def receipt!(path)
      data = JSON.parse(File.read(path))
      unless data["endpoint"] == "kling/v4.5-preview/image-to-video" && data.dig("input", "resolution") == "480p" && !data.dig("output", "draft_id").to_s.empty?
        raise ArgumentError, "Review needs a saved Kling 480p draft receipt with draft_id"
      end
      data
    end

    def decide!(receipt, answer, note:)
      raise ArgumentError, "Decision must be yes or no" unless %w[yes no].include?(answer)
      raise ArgumentError, "NOTE must quote the user's review decision" if note.to_s.strip.empty?
      receipt = File.expand_path(receipt, @root)
      data = receipt!(receipt)
      video = File.expand_path(data.fetch("path"), @root)
      raise ArgumentError, "Download and review the draft video first" unless File.file?(video) && File.size?(video)
      id = data.fetch("output").fetch("draft_id")
      record = { draft_id: id, decision: answer, user_approval: note, recorded_at: Time.now.iso8601,
        receipt: receipt, receipt_sha256: Digest::SHA256.file(receipt).hexdigest,
        video: video, video_sha256: Digest::SHA256.file(video).hexdigest }
      write(decision_path(id), record)
      record
    end

    def check!(id)
      path = decision_path(id)
      raise ArgumentError, "Kling draft #{id} needs its own Yes review before upscaling" unless File.file?(path)
      decision = JSON.parse(File.read(path))
      raise ArgumentError, "Kling draft was rejected; no upscale authorized" unless decision["decision"] == "yes" && decision["draft_id"] == id
      %w[receipt video].each do |key|
        file = decision.fetch(key)
        unless File.file?(file) && Digest::SHA256.file(file).hexdigest == decision.fetch("#{key}_sha256")
          raise ArgumentError, "Reviewed #{key} changed; review this draft again"
        end
      end
      data = receipt!(decision.fetch("receipt"))
      raise ArgumentError, "Review belongs to another draft" unless data.dig("output", "draft_id") == id
      expires = data.dig("output", "draft_expires_at")
      # Older receipts may lack the explicit provider expiry; use the conservative 14-day limit.
      deadline = expires ? Float(expires) / 1000 : Time.iso8601(data.fetch("created_at")).to_f + 14 * 86_400
      raise ArgumentError, "Kling draft expired; generate and review a new draft" if Time.now.to_f >= deadline
      true
    end

    def write(path, data)
      FileUtils.mkdir_p(File.dirname(path))
      File.write("#{path}.tmp", JSON.pretty_generate(data))
      File.rename("#{path}.tmp", path)
    end
  end
end
