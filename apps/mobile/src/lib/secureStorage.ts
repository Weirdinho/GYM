import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import CryptoJS from 'crypto-js';
const KEY_NAME='repwise_local_data_encryption_key';
let keyPromise:Promise<string>|null=null;
async function getKey():Promise<string>{
 if(!keyPromise)keyPromise=(async()=>{let key=await SecureStore.getItemAsync(KEY_NAME);if(!key){const bytes=await Crypto.getRandomBytesAsync(32);key=Array.from(bytes).map(v=>v.toString(16).padStart(2,'0')).join('');await SecureStore.setItemAsync(KEY_NAME,key);}return key;})();
 return keyPromise;
}
export async function getEncryptedLocalItem(key:string):Promise<string|null>{
 const encrypted=await AsyncStorage.getItem(key);if(!encrypted)return null;
 try{return CryptoJS.AES.decrypt(encrypted,await getKey()).toString(CryptoJS.enc.Utf8)||null;}catch{return null;}
}
export async function setEncryptedLocalItem(key:string,value:string):Promise<void>{
 const secret=await getKey();await AsyncStorage.setItem(key,CryptoJS.AES.encrypt(value,secret).toString());
}
export async function removeEncryptedLocalItem(key:string):Promise<void>{await AsyncStorage.removeItem(key);}