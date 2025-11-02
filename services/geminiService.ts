// This service now uses the free ViaCEP API instead of Google Gemini.

export interface GetFullAddressResult {
    fullAddress: string;
    numberFound: boolean;
}

// Cleans CEP by removing non-digit characters
const cleanCep = (cep: string): string => {
    return cep.replace(/\D/g, '');
};

export const getFullAddress = async (
    complemento: string, 
    cep: string,
): Promise<GetFullAddressResult> => {
    const sanitizedCep = cleanCep(cep);
    const numberFound = /\d/.test(complemento);

    if (sanitizedCep.length !== 8) {
        // If CEP is invalid, return the original data as the address
        const fallbackAddress = [complemento, cep].filter(Boolean).join(', ');
        return { fullAddress: fallbackAddress || "CEP inválido", numberFound: true }; // Assume number is not needed if CEP is bad
    }

    try {
        const response = await fetch(`https://viacep.com.br/ws/${sanitizedCep}/json/`);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const data = await response.json();

        if (data.erro) {
            // CEP not found by the API
            const fallbackAddress = [complemento, cep].filter(Boolean).join(', ');
            return { fullAddress: fallbackAddress || "CEP não encontrado", numberFound: true }; // Assume number not needed
        }

        // Build the address from API response and complemento, avoiding duplicating street name.
        const addressParts = [];
        
        // If 'complemento' contains the street name, it's the primary component.
        if (data.logradouro && complemento.toLowerCase().includes(data.logradouro.toLowerCase())) {
            addressParts.push(complemento);
        } else {
            // Otherwise, prepend the street name from the API.
            addressParts.push(data.logradouro, complemento);
        }
        
        addressParts.push(data.bairro, data.localidade, data.uf);

        const fullAddress = addressParts.filter(Boolean).join(', ');
        return { fullAddress: fullAddress || `Não foi possível montar o endereço para: ${cep}`, numberFound };

    } catch (error) {
        console.error("Error calling ViaCEP API:", error);
        const fallbackAddress = [complemento, cep].filter(Boolean).join(', ');
        return { fullAddress: `Erro ao buscar CEP. Dados originais: ${fallbackAddress}`, numberFound: true }; // Assume number not needed
    }
};