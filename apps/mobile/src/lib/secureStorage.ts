import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import CryptoJS from 'crypto-js';
const KEY_NAME='repwise_local_data_encryption_key';
let keyPromise:Promise<string>|null=null;
async function getKey():Promise<string>{
 if(!keyPromise)keyPromise=(async()=>{let key=await SecureStore.getItemAsync(KEY_NAME);if(!key){const bytes=await Crypto.getRandomBytesAsync(64);key=Array.from(bytes).map(v=>v.toString(16).padStart(2,'0')).join('');await SecureStore.setItemAsync(KEY_NAME,key);}return key;})();
 return keyPromise;
}
export async function getEncryptedLocalItem(key:string):Promise<string|null>{
 const stored=await AsyncStorage.getItem(key);if(!stored)return null;const [ivHex,mac,ciphertext]=stored.split('.');if(!ivHex||!mac||!ciphertext)return null;
 try{const secret=await getKey();const hmacKey=CryptoJS.enc.Hex.parse(secret.slice(64));const expected=CryptoJS.HmacSHA256(ivHex+'.'+ciphertext,hmacKey).toString();if(expected!==mac)return null;const plain=CryptoJS.AES.decrypt(ciphertext,CryptoJS.enc.Hex.parse(secret.slice(0,64)),{iv:CryptoJS.enc.Hex.parse(ivHex),mode:CryptoJS.mode.CBC,padding:CryptoJS.pad.Pkcs7}).toString(CryptoJS.enc.Utf8);return plain||null;}catch{return null;}
}
export async function setEncryptedLocalItem(key:string,value:string):Promise<void>{
 const secret=await getKey();const iv=await Crypto.getRandomBytesAsync(16);const ivHex=Array.from(iv).map(v=>v.toString(16).padStart(2,'0')).join('');const cipher=CryptoJS.AES.encrypt(value,CryptoJS.enc.Hex.parse(secret.slice(0,64)),{iv:CryptoJS.enc.Hex.parse(ivHex),mode:CryptoJS.mode.CBC,padding:CryptoJS.pad.Pkcs7}).toString();const mac=CryptoJS.HmacSHA256(ivHex+'.'+cipher,CryptoJS.enc.Hex.parse(secret.slice(64))).toString();await AsyncStorage.setItem(key,ivHex+'.'+mac+'.'+cipher);
}
export async function removeEncryptedLocalItem(key:string):Promise<void>{await AsyncStorage.removeItem(key);}
export async function removeEncryptedItemsWithPrefix(prefix:string):Promise<void>{const keys=await AsyncStorage.getAllKeys();const matches=keys.filter(key=>key.startsWith(prefix));if(matches.length)await AsyncStorage.multiRemove(matches);}
