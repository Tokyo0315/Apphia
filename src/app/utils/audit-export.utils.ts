import * as Papa from "papaparse";

export function exportAuditCsv(filteredData: any[], displayedColumns: string[], columnLabels: any, fileName: string) {
    if (!filteredData?.length) {
        alert("No data available to export.");
        return;
    }

    const exportData = filteredData.map(item => {
        const row: any = {};
        displayedColumns.forEach(col => {
            row[columnLabels[col] || col] = item[col] ?? "";
        });
        return row;
    });

    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();

    URL.revokeObjectURL(link.href);
}
