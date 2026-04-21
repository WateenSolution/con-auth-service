const { capitalizeFirst } = require("wdp2-common-libraries");
const { formatDate } = require("../helper/helper");
const { formatTimestamp } = require("../helper/helper");
const { imageToBase64 } = require("./helper");
const { addWatermark } = require("./Watermark");

const logTemplate = (data) => {
  const watermarkDiv = addWatermark({ watermark: "eContract", type: "text" });

const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Contract Information</title>
    <style>
            body {
                    font-family: Arial, sans-serif;
                    margin: 0;
                    padding: 20px;
                    position: relative;
            }

            .watermark {
                    position: fixed;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%) rotate(-30deg);
                    font-size: 90px;
                    color: rgba(0, 0, 0, 0.08);
                    z-index: 0;
                    pointer-events: none;
                    white-space: nowrap;
            }

            .container {
                    display: grid;
                    grid-template-columns: 4fr 1fr;
                    gap: 20px;
                    border-bottom: 1px solid #e2e6f0;
                    padding-bottom: 30px;
                    margin-bottom: 30px;
                    position: relative;
                    z-index: 1;
            }

            .card {
                    background: #fff;
            }

            .card h2 {
                    margin: 0 0 24px 0;
                    font-size: 20px;
                    font-weight: 600;
                    color: #2d2f36;
            }

            .info-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 16px;
            }

            .info-item {
                    display: flex;
                    flex-direction: column;
            }

            .label {
                    font-size: 14px;
                    color: #5a5c63;
            }

            .value {
                    font-weight: 600;
                    font-size: 15px;
                    margin-top: 4px;
                    color: #2d2f36;
            }

            .qr-section {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: flex-start;
            }

            .qr-section img {
                    width: 130px;
                    height: 130px;
            }

            .preview {
                    position: relative;
                    z-index: 1;
            }

            .preview h2 {
                    font-size: 18px;
                    margin: 0 0 16px 0;
                    color: #2d2f36;
            }

            .logs-section {
                    position: relative;
                    z-index: 1;
                    margin-top: 30px;
                    overflow-x: auto;
            }

            .logs-section h2 {
                    font-size: 18px;
                    margin: 0 0 16px 0;
                    color: #2d2f36;
                    font-weight: 600;
            }

            .logs-table {
                    width: 100%;
                    border-collapse: collapse;
                    background: #fff;
                    table-layout: fixed;
            }

            .logs-table th {
                    background: #f5f7fa;
                    padding: 12px;
                    text-align: left;
                    font-size: 14px;
                    font-weight: 600;
                    color: #2d2f36;
                    border: 1px solid #e2e6f0;
                    word-wrap: break-word;
                    overflow-wrap: break-word;
            }

            .logs-table td {
                    padding: 12px;
                    font-size: 14px;
                    color: #5a5c63;
                    border: 1px solid #e2e6f0;
                    word-wrap: break-word;
                    overflow-wrap: break-word;
                    overflow: hidden;
                    text-overflow: ellipsis;
            }

            .logs-table tr:nth-child(even) {
                    background: #f9fafb;
            }
    </style>
</head>
<body>
    ${watermarkDiv}
    <div class="container">
            <div class="card">
                    <h2>${capitalizeFirst(data?.title)}</h2>
                    <div class="info-grid">
                            <div class="info-item">
                                    <span class="label">Contract Number:</span>
                                    <span class="value">${data?.id}</span>
                            </div>
                            <div class="info-item">
                                    <span class="label">Contract Type:</span>
                                    <span class="value">${data?.categoryName}</span>
                            </div>
                            <div class="info-item">
                                    <span class="label">Status:</span>
                                    <span class="value">${capitalizeFirst(data?.status)}</span>
                            </div>
                            <div class="info-item">
                                    <span class="label">Effective Date:</span>
                                    <span class="value">${formatDate(
                                        data?.effectiveDate
                                    )}</span>
                            </div>
                            <div class="info-item">
                                    <span class="label">Expiry Date:</span>
                                    <span class="value">${formatDate(data?.expiryDate)}</span>
                            </div>
                            <div class="info-item">
                                    <span class="label">Jurisdiction:</span>
                                    <span class="value">${data?.city || ""}${
    data.country ? ", " + data?.country : ""
}</span>
                            </div>
                    </div>
            </div>

            <div class="qr-section">
                    <img src=${data?.qrCode} alt="QR Code">
            </div>
    </div>
 <div class="preview">
    <div class="logs-section">
            <h2>Event Logs</h2>
            <table class="logs-table">
                    <thead>
                            <tr>
                                    <th>Event Name</th>
                                    <th>Action</th>
                                    <th>Status</th>
                                    <th>Created By</th>
                                    <th>IP Address</th>
                                    <th>Created At</th>
                                    <th>Updated At</th>
                                    <th>Location</th>
                            </tr>
                    </thead>
                    <tbody>
                            ${
                                data?.logs && data.logs.length > 0
                                    ? data.logs
                                            .map(
                                                (log) => `
                                                                            <tr>
                                                                                    <td>${log?.name || "-"}</td>
                                                                                    <td>${
                                                                                        capitalizeFirst(log?.action) ||
                                                                                        "-"
                                                                                    }</td>
                                                                                    <td>${
                                                                                        capitalizeFirst(log?.status) ||
                                                                                        "-"
                                                                                    }</td>
                                                                                    <td>${
                                                                                        `${log?.user?.username || log?.user?.name}` || "-"
                                                                                    }</td>
                                                                                    <td>${
                                                                                        log?.device?.ipAddress || "-"
                                                                                    }</td>
                                                                                    <td>${formatTimestamp(
                                                                                        log?.createdAt
                                                                                    )}</td>
                                                                                    <td>${formatTimestamp(
                                                                                        log?.updatedAt
                                                                                    )}</td>
                                                                                    <td>
                                                                                    ${log?.device?.country || "-"}
                                                                                    </td>
                                                                            </tr>
                                                                    `
                                            )
                                            .join("")
                                    : `<tr><td colspan="8" style="text-align: center;">No logs available</td></tr>`
                            }
                    </tbody>
            </table>
    </div>
    </div>
</body>
</html>`;

  return html;
};

module.exports = { logTemplate };
