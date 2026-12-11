import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import { gcm } from '@noble/ciphers/aes.js';
import { bytesToHex, hexToBytes } from '@noble/ciphers/utils.js';
const KEY_NAME='repwise_local_data_encryption_key';
let keyPromise:Promise<string>|null=null;
async function getKey():Promise<string>{
 if(!keyPromise)keyPromise=(async()=>{let key=await SecureStore.getItemAsync(KEY_NAME);if(!key){key=bytesToHex(await Crypto.getRandomBytesAsync(32));await SecureStore.setItemAsync(KEY_NAME,key);}return key;})();
 return keyPromise;
}
export async function getEncryptedLocalItem(key:string):Promise<string|null>{
 const stored=await AsyncStorage.getItem(key);if(!stored)return null;const [nonceHex,cipherHex]=stored.split('.');if(!nonceHex||!cipherHex){await AsyncStorage.removeItem(key);return null;}
 try{const plain=gcm(hexToBytes(await getKey()),hexToBytes(nonceHex)).decrypt(hexToBytes(cipherHex));return new TextDecoder().decode(plain)||null;}catch{await AsyncStorage.removeItem(key);return null;}
}
export async function setEncryptedLocalItem(key:string,value:string):Promise<void>{
 const nonce=await Crypto.getRandomBytesAsync(12);const nonceHex=bytesToHex(nonce);const cipher=gcm(hexToBytes(await getKey()),nonce).encrypt(new TextEncoder().encode(value));await AsyncStorage.setItem(key,nonceHex+'.'+bytesToHex(cipher));
}
export async function removeEncryptedLocalItem(key:string):Promise<void>{await AsyncStorage.removeItem(key);}
export async function removeEncryptedItemsWithPrefix(prefix:string):Promise<void>{const keys=await AsyncStorage.getAllKeys();const matches=keys.filter(key=>key.startsWith(prefix));if(matches.length)await AsyncStorage.multiRemove(matches);}