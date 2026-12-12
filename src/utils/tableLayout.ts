// Reserve a little extra room for descriptive cells while keeping short numeric cells writable.
export function tableColumnWeights(columns: string[], rows: string[][]): number[] {
  return columns.map((column, index) => {
    const longest = rows.reduce((max, row) => Math.max(max, (row[index] ?? '').length), column.length);
    return Math.max(8, Math.min(24, longest + 2));
  });
}

export function wrapTableText(value: string, capacity: number): string[] {
  return value.split('\n').flatMap(line => {
    const lines: string[] = [];
    let remaining = line;
    while (remaining.length > capacity) {
      const space = remaining.lastIndexOf(' ', capacity);
      const split = space > 0 ? space : capacity;
      lines.push(remaining.slice(0, split));
      remaining = remaining.slice(split).trimStart();
    }
    return [...lines, remaining];
  });
}
