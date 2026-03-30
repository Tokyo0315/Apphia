// src/app/utils/date-utils.ts

export class DateUtils {
    static months = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
    ];

    static formatDate(dateString: string) {
        const date = new Date(dateString);
        const monthIndex = date.getMonth();
        const day = date.getDate();
        const year = date.getFullYear();
        const time = date.toLocaleTimeString();
        const monthName = this.months[monthIndex];
        return `${monthName} ${day}, ${year} ${time}`;
    }

    /**
     * Converts a Date or date string into 'MM-DD-YYYY'
     */
    static formatToDash(date: Date | string): string {
        const d = new Date(date);
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        const year = d.getFullYear();

        return `${month}-${day}-${year}`;
    }

    /**
     * Removes delimiters and returns YYYYMMDD
     * Examples:
     *  - 2025-12-01 → 20251201
     *  - 2025/12/01 → 20251201
     *  - Date → 20251201
     */
    static toYYYYMMDD(date: Date | string): string {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");

        return `${year}${month}${day}`;
    }

    /**
     * Converts YYYYMMDD into a formatted date
     * @param value YYYYMMDD
     * @param delimiter '-' | '/'
     * @returns formatted date string
     */
    static fromYYYYMMDD(value: string, delimiter: "-" | "/" = "-"): string {
        if (!/^\d{8}$/.test(value)) {
            throw new Error("Invalid YYYYMMDD format");
        }

        const year = value.slice(0, 4);
        const month = value.slice(4, 6);
        const day = value.slice(6, 8);

        return `${year}${delimiter}${month}${delimiter}${day}`;
    }
}
