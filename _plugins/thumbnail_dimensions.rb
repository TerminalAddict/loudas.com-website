require "fastimage"

module ThumbnailDimensions
  def thumbnail_dimensions(path)
    file = File.join(@context.registers[:site].source, path)
    return "" unless File.file?(file)

    width, height = FastImage.size(file)
    return "" unless width&.positive? && height&.positive?

    %(width="#{width}" height="#{height}")
  end
end

Liquid::Template.register_filter(ThumbnailDimensions)
