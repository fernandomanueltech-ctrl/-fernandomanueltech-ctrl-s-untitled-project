/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Dicionário oficial de Abreviações de Províncias para NIF em Angola.
 * Chave: Nome completo da Província.
 * Valor: Abreviação correspondente usada no NIF angolano.
 */
export const PROVINCE_NIF_CODES: Record<string, string> = {
  "Luanda": "LA",
  "Bengo": "BO",
  "Benguela": "BE",
  "Bié": "BI",
  "Cabinda": "CA",
  "Cuando Cubango": "CC",
  "Cuanza Norte": "CN",
  "Cuanza Sul": "CS",
  "Cunene": "CU",
  "Huambo": "HA",
  "Huíla": "HU",
  "Lunda Norte": "LN",
  "Lunda Sul": "LS",
  "Malanje": "MA",
  "Moxico": "MO",
  "Namibe": "NA",
  "Uíge": "UI",
  "Zaire": "ZA"
};

/**
 * Mapa reverso para obter o nome da província através da sigla do NIF.
 */
export const NIF_CODE_TO_PROVINCE: Record<string, string> = Object.entries(PROVINCE_NIF_CODES).reduce(
  (acc, [province, code]) => {
    acc[code] = province;
    return acc;
  },
  {} as Record<string, string>
);

export interface NIFValidationResult {
  isValid: boolean;
  normalizedNIF: string;
  error?: string;
  province?: string;
  provinceCode?: string;
}

/**
 * Valida se um número de NIF segue rigorosamente o padrão administrativo de Angola:
 * 1. Tem exatamente 14 caracteres.
 * 2. Começa com 9 dígitos numéricos.
 * 3. Contém 2 letras correspondentes a uma sigla de província angolana legítima (como LA, MA, BE, etc.).
 * 4. Termina com 3 dígitos numéricos.
 * 
 * @param nif String original contendo o NIF a validar.
 * @returns NIFValidationResult contendo estado de validade e metadados.
 */
export function validateAngolanNIF(nif: string): NIFValidationResult {
  if (!nif) {
    return {
      isValid: false,
      normalizedNIF: "",
      error: "O NIF não pode estar vazio."
    };
  }

  // Remove espaços desnecessários e torna maiúsculas
  const cleaned = nif.trim().toUpperCase();

  // 1. Verificação de comprimento básico
  if (cleaned.length !== 14) {
    return {
      isValid: false,
      normalizedNIF: cleaned,
      error: `Comprimento incorreto (${cleaned.length} caracteres). O NIF angolano deve conter exatamente 14 caracteres.`
    };
  }

  // 2. Extração de blocos: 9 dígitos + 2 letras + 3 dígitos
  const firstPartNumeric = cleaned.substring(0, 9);
  const provincePartLetters = cleaned.substring(9, 11);
  const lastPartNumeric = cleaned.substring(11, 14);

  // Validar se primeira parte é numérica
  if (!/^\d{9}$/.test(firstPartNumeric)) {
    return {
      isValid: false,
      normalizedNIF: cleaned,
      error: "Os primeiros 9 caracteres do NIF devem ser exclusivamente numéricos."
    };
  }

  // Validar se parte intermediária é letras
  if (!/^[A-Z]{2}$/.test(provincePartLetters)) {
    return {
      isValid: false,
      normalizedNIF: cleaned,
      error: "Os caracteres 10 e 11 devem ser as duas letras correspondentes à província angolana (ex: LA, HU, BE)."
    };
  }

  // Validar se última parte é numérica
  if (!/^\d{3}$/.test(lastPartNumeric)) {
    return {
      isValid: false,
      normalizedNIF: cleaned,
      error: "Os últimos 3 caracteres do NIF devem ser exclusivamente numéricos."
    };
  }

  // 3. Validar se as letras correspondem a uma Província angolana real cadastrada
  const detectedProvince = NIF_CODE_TO_PROVINCE[provincePartLetters];
  if (!detectedProvince) {
    // Obter lista de siglas válidas para apresentar na mensagem de erro amigável
    const validCodes = Object.values(PROVINCE_NIF_CODES).sort().join(", ");
    return {
      isValid: false,
      normalizedNIF: cleaned,
      error: `A sigla de província "${provincePartLetters}" é inválida. Siglas válidas permitidas pelo fisco de Angola (AGT): ${validCodes}`
    };
  }

  return {
    isValid: true,
    normalizedNIF: cleaned,
    province: detectedProvince,
    provinceCode: provincePartLetters
  };
}
