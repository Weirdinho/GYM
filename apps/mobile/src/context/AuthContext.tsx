import React,{createContext,useContext,useEffect,useMemo,useState}from'react';
import{api,clearToken,readToken,saveToken}from'../lib/api';
export type UserProfile={name:string;age:number;heightCm:number;weightKg:number;experience:'Beginner'|'Intermediate'|'Advanced';goal:'Muscle building'|'Fat loss'|'Strength'|'Endurance'|'General fitness';location:'Gym'|'Home'|'Both';availableEquipment:string[];daysPerWeek:number;sessionDurationMin:number;targetMuscles:string[];limitations:string;onboardingCompleted:boolean;avatarUrl?:string};
export type User={id:string;name:string;email:string;role:'consumer'|'admin'|'content_manager';emailVerified:boolean;planTier:'free'|'pro';subscriptionStatus:string;profile:UserProfile;createdAt:string};
type AuthValue={user:User|null;loading:boolean;signIn:(email:string,password:string)=>Promise<void>;signUp:(name:string,email:string,password:string)=>Promise<void>;updateUser:(user:User)=>void;signOut:()=>Promise<void>};
const C=createContext<AuthValue|null>(null);
export function AuthProvider({children}:React.PropsWithChildren){const[user,setUser]=useState<User|null>(null);const[loading,setLoading]=useState(true);
useEffect(()=>{let alive=true;(async()=>{try{const token=await readToken();if(token){const r=await api<{user:User|null}>('/api/auth/me');if(alive)setUser(r.user);}}catch{await clearToken();}finally{if(alive)setLoading(false);}})();return()=>{alive=false};},[]);
const signIn=async(email:string,password:string)=>{const r=await api<{user:User;token:string}>('/api/auth/login',{method:'POST',body:JSON.stringify({email,password})});await saveToken(r.token);setUser(r.user);};
const signUp=async(name:string,email:string,password:string)=>{const r=await api<{user:User;token:string}>('/api/auth/signup',{method:'POST',body:JSON.stringify({name,email,password})});await saveToken(r.token);setUser(r.user);};
const signOut=async()=>{try{await api('/api/auth/logout',{method:'POST'});}finally{await clearToken();setUser(null);}};
const value=useMemo(()=>({user,loading,signIn,signUp,updateUser:setUser,signOut}),[user,loading]);
return <C.Provider value={value}>{children}</C.Provider>}
export function useAuth(){const v=useContext(C);if(!v)throw new Error('useAuth must be inside AuthProvider');return v;}
