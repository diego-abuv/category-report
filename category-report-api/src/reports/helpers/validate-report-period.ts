
function convertStringToDate(dateString: string): Date {
    const dateParts = dateString.split('-');
    const year = parseInt(dateParts[0], 10);
    const month = parseInt(dateParts[1], 10) - 1; // Subtrai 1 por que meses são zero-based no JavaScript
    const day = parseInt(dateParts[2], 10);

    return new Date(year, month, day);
}

export function isValidReportPeriod(startDate: string, endDate: string ): boolean {
    
    const startDateConverted = convertStringToDate(startDate);
    const endDateConverted = convertStringToDate(endDate);

    // Confere se data inicial menor ou igual que final
    if (startDateConverted <= endDateConverted) {
        return true;
    } else {
        return false;
    }
} 