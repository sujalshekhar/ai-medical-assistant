export const parseDate = (dateStr: string) => {
    const [datePart, timePart] = dateStr.split(', ');
    const [day, month, year] = datePart.split('/').map(Number);
    const [hours, minutes, seconds] = timePart.split(':').map(Number);

    return new Date(year, month - 1, day, hours, minutes, seconds);
};

export const formatHumanDate = (date: Date) => {
    console.log("Formatting date:", date);
    const datePart = date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });

    const timePart = date.toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });

    console.log("Formatted datePart:", datePart, "timePart:", timePart);

    return `${datePart} • ${timePart}`;
};
