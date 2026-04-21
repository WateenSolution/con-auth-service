/**
 * Returns a centered, diagonal watermark (text or image)
 * @param {Object} opts
 * @param {'text'|'image'} [opts.type='text']
 * @param {string} [opts.watermark='']
 * @param {string} [opts.rotation='-45deg']
 * @returns {string}
 */
function addWatermark({
  watermark = "",
  type = "text",
  rotation = "-45deg",
} = {}) {
  const commonStyle = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) ${
      type !== "image" ? `rotate(${rotation})` : ""
    };
    pointer-events: none;
    z-index: 99999;
    user-select: none;
  `;

  const textWatermarkDiv = `
    <div style="
      ${commonStyle}
      width: 100%;
      text-align: center;
      font-size: 90px;
      color: rgba(0,0,0,0.1);
    ">
      ${watermark}
    </div>
  `;

  const imageWatermarkDiv = `
    <div style="
      ${commonStyle}
      opacity: 0.08;
    ">
      <img src="${watermark}" alt="Watermark"
           style="max-width: 70vw; max-height: 70vh;" />
    </div>
  `;

  return type === "image" && watermark ? imageWatermarkDiv : textWatermarkDiv;
}

module.exports = { addWatermark };
