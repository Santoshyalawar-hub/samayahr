import api from "@/lib/apiClient";

export async function downloadPayslip(payrollId, employeeName = "employee", payrollMonth = "payslip") {
  const response = await api.get(`/api/payroll/${payrollId}/download-payslip`, {
    responseType: "blob",
  });
  const contentType = response.headers?.["content-type"] || "";
  if (contentType.includes("application/json")) {
    const text = await response.data.text();
    let message = "Could not download the payslip.";
    try { message = JSON.parse(text)?.message || message; } catch { /* keep fallback */ }
    throw new Error(message);
  }

  const safeName = String(employeeName || "employee").trim().replace(/[^a-z0-9_-]+/gi, "_");
  const safeMonth = String(payrollMonth || "payslip").trim().replace(/[^a-z0-9_-]+/gi, "_");
  const objectUrl = URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = `${safeName}_${safeMonth}_salary_slip.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

export async function printPayslip(payrollId) {
  const printWindow = window.open("about:blank", "_blank");
  if (!printWindow) throw new Error("Allow pop-ups to print the payslip.");
  printWindow.opener = null;
  try {
    const response = await api.get(`/api/payroll/${payrollId}/download-payslip`, { responseType: "blob" });
    const contentType = response.headers?.["content-type"] || "";
    if (contentType.includes("application/json")) {
      const text = await response.data.text();
      let message = "Could not open the payslip for printing.";
      try { message = JSON.parse(text)?.message || message; } catch { /* keep fallback */ }
      throw new Error(message);
    }
    const objectUrl = URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
    printWindow.location.href = objectUrl;
    window.setTimeout(() => {
      try { printWindow.focus(); printWindow.print(); } catch { /* PDF viewer remains available for manual printing */ }
    }, 1200);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
  } catch (error) {
    printWindow.close();
    throw error;
  }
}
