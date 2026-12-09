(function () {
    function credentialKey(email) {
        return `task-user-credentials:${encodeURIComponent(email.trim().toLowerCase())}`;
    }

    async function hashPassword(password, salt) {
        const input = new TextEncoder().encode(`${salt}:${password}`);
        const digest = await crypto.subtle.digest("SHA-256", input);

        return Array.from(new Uint8Array(digest), function (byte) {
            return byte.toString(16).padStart(2, "0");
        }).join("");
    }

    async function createCredential(password) {
        const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)), function (byte) {
            return byte.toString(16).padStart(2, "0");
        }).join("");

        return {
            salt: salt,
            hash: await hashPassword(password, salt)
        };
    }

    async function verifyPassword(password, credential) {
        if (
            !credential ||
            typeof credential.salt !== "string" ||
            typeof credential.hash !== "string"
        ) {
            return false;
        }

        return (await hashPassword(password, credential.salt)) === credential.hash;
    }

    window.TaskAuth = Object.freeze({
        credentialKey: credentialKey,
        createCredential: createCredential,
        verifyPassword: verifyPassword
    });
})();
