require_relative "base"

module Fal
  module Models
    class KlingImageToVideo < Base
      ENDPOINT = "kling/v4.5-preview/image-to-video".freeze
      DEFAULT_RES = "480p".freeze
      DEFAULTS = { resolution: DEFAULT_RES, duration: 10, enable_safety_checker: true }.freeze
      PARAMS = %i[prompt start_image_url end_image_url duration resolution enable_safety_checker].freeze

      def self.duration(seconds)
        value = Float(seconds)
        raise ArgumentError, "Kling duration must be positive and at most 45 seconds" unless value.finite? && value > 0 && value <= 45
        [3, value.ceil].max
      end

      def animate(**input) = call(**input)

      def call(**input)
        input[:duration] = self.class.duration(input[:duration]) if input.key?(:duration)
        input[:resolution] = input[:resolution].downcase if input[:resolution].is_a?(String)
        super
      end

      private

      def validate!(input)
        unknown = input.keys - PARAMS
        raise ArgumentError, "Kling unsupported params: #{unknown.join(', ')}" if unknown.any?
        raise ArgumentError, "Kling resolution must be 480p or 1080p" unless %w[480p 1080p].include?(input[:resolution])
        raise ArgumentError, "Kling requires a start_image_url or end_image_url" unless %i[start_image_url end_image_url].any? { |key| input[key].is_a?(String) && !input[key].strip.empty? }
        raise ArgumentError, "enable_safety_checker must be true or false" unless [true, false].include?(input[:enable_safety_checker])
        raise ArgumentError, "Kling prompt must be a string of at most 52000 characters" if input.key?(:prompt) && (!input[:prompt].is_a?(String) || input[:prompt].length > 52_000)
        super
      end
    end
  end
end
