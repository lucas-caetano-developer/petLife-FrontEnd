export function onlyNumbers(value: string | number = ''): string {
  return String(value).replace(/\D/g, '')
}

export function normalizeCPF(value: string | number = ''): string {
  let v = onlyNumbers(value).slice(0, 11)
  v = v.replace(/(\d{3})(\d)/, '$1.$2')
  v = v.replace(/(\d{3})(\d)/, '$1.$2')
  v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2')
  return v
}

export function normalizeCEP(value: string | number = ''): string {
  let v = onlyNumbers(value).slice(0, 8)
  if (v.length > 5) {
    v = v.replace(/^(\d{5})(\d)/, '$1-$2')
  }
  return v
}

export function normalizePhone(value: string | number = ''): string {
  let v = onlyNumbers(value).slice(0, 9)
  v = v.replace(/(\d{5})(\d)/, '$1-$2')
  return v
}

export function normalizeCardNumber(value: string | number = ''): string {
  let v = onlyNumbers(value).slice(0, 16)
  return v.replace(/(\d{4})(?=\d)/g, '$1 ')
}

export function normalizeDate(value: string | number = ''): string {
  let v = onlyNumbers(value).slice(0, 8)
  if (v.length >= 5) {
    return `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`
  } else if (v.length >= 3) {
    return `${v.slice(0, 2)}/${v.slice(2)}`
  }
  return v
}
