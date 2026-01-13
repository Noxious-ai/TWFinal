import axios from "axios";

const EMAIL_API_URL = "https://rapid-email-verifier.fly.dev/api/validate";

export const validateEmail = async (email) => {
    try {
        const response = await axios.get(EMAIL_API_URL, {
            params: { email },
        });

        if (response.data?.validations?.syntax === false) {
            return { valid: false, message: "Format email invalid" };
        }

        if (response.data?.validations?.domain_exists == false) 
        {
            return { valid: false, message: "Domeniu email invalid" };
        }

        return { valid: true, message: null };
    } catch (error) {
        console.error("Eroare validare email:", error.message);
        return { valid: true, message: null };
    }
};
