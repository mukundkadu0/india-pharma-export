// Visitor-supplied text goes into these files, so a cell starting like a spreadsheet formula
// is prefixed with a quote mark to stop Excel running it. Phone numbers are left as typed.
const cell = (value: string) => `"${value.replace(/^(?!\+[\d ()-]+$)(?=[=+\-@\t\r])/, "'").replaceAll('"', '""')}"`;

// The BOM makes Excel read the file as UTF-8.
export const toCsv = (rows: string[][]) => '\ufeff' + rows.map((row) => row.map(cell).join(',')).join('\r\n');
