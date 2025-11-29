import * as Crypto from 'expo-crypto';

export const hashPasscode = async (passcode: string): Promise<string> => {
    const digest = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        passcode
    );
    return digest;
};
