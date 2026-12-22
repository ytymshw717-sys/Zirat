require_relative "base"
require_relative "../../workflow/kling_drafts"

module Fal
  module Models
    class KlingDraftToVideo < Base
      ENDPOINT = "kling/v4.5-preview/draft-to-video".freeze

      def complete(draft_id:) = call(draft_id: draft_id)

      private

      def validate!(input)
        raise ArgumentError, "Kling draft completion accepts only draft_id" unless input.keys == [:draft_id]
        raise ArgumentError, "draft_id is required" unless input[:draft_id].is_a?(String) && !input[:draft_id].strip.empty?
        Workflow::KlingDrafts.new.check!(input[:draft_id])
        super
      end
    end
  end
end
