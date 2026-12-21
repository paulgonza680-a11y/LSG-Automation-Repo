
// random Character
export class DataGenerator {
    static randomNumber(length = 10) {
        return Math.floor(
            Math.random() * Math.pow(10, length)
        )
        .toString()
        .padStart(length, '0');
    }

    static randomString(length = 20) {
        const chars =
            'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

        let result = '';

        for (let i = 0; i < length; i++) {
            result += chars.charAt(
                Math.floor(Math.random() * chars.length)
            );
        }

        return result;
    }
}

//Special Characters
export function randomSpecialChar(length = 10) {
    const chars = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    let result = '';

    for (let i = 0; i < length; i++) {
        result += chars.charAt(
            Math.floor(Math.random() * chars.length)
        );
    }

    return result;
}

// Alphanumeric + Special Characters
export function randomInvalidToken(length = 20) {
    const chars =
        'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';

    let result = '';

    for (let i = 0; i < length; i++) {
        result += chars.charAt(
            Math.floor(Math.random() * chars.length)
        );
    }

    return result;
}

export function generateRandomAlphabetic(length = 10) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(
      Math.floor(Math.random() * chars.length)
    );
  }

  return result;
}

export function generateAmount() {
    return Math.floor(Math.random() * 999) + 1;
}

export async function waitForSeconds(page, seconds) {

    await page.waitForTimeout(seconds * 1000);

}