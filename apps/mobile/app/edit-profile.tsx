import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { api } from '../src/lib/api';
import { useAuth, type User } from '../src/context/AuthContext';
const goals=['Muscle building','Fat loss','Strength','Endurance','General fitness'];
const levels=['Beginner','Intermediate','Advanced'];
const locations=['Gym','Home','Both'];
export default function EditProfile(){
 const {user,updateUser}=useAuth(); const p=user?.profile;
 const [name,setName]=useState(p?.name||user?.name||'');
 const [goal,setGoal]=useState(p?.goal||'General fitness');
 const [level,setLevel]=useState(p?.experience||'Beginner');
 const [location,setLocation]=useState(p?.location||'Both');
 const [days,setDays]=useState(String(p?.daysPerWeek||4));
 const [duration,setDuration]=useState(String(p?.sessionDurationMin||45));
 const [weight,setWeight]=useState(String(p?.weightKg||72));
 const [limitations,setLimitations]=useState(p?.limitations||'');
 const [busy,setBusy]=useState(false);
 const save=async()=>{if(!user)return;if(name.trim().length<2)return Alert.alert('Name required','Enter at least 2 characters.');setBusy(true);try{const r=await api<{user:User}>('/api/profile',{method:'PUT',body:JSON.stringify({name:name.trim(),goal,experience:level,location,daysPerWeek:Number(days),sessionDurationMin:Number(duration),weightKg:Number(weight),limitations})});updateUser(r.user);Alert.alert('Profile updated','Your training preferences have been saved.',[{text:'Done',onPress:()=>router.back()}]);}catch(e){Alert.alert('Could not save',e instanceof Error?e.message:'Try again.');}finally{setBusy(false);}};
 const choices=(items:string[],value:string,onChange:(v:any)=>void)=><View style={s.chips}>{items.map(x=><Pressable key={x} onPress={()=>onChange(x)} style={[s.chip,value===x&&s.active]}><Text style={[s.chipText,value===x&&s.activeText]}>{x}</Text></Pressable>)}</View>;
 return <ScrollView style={s.page} contentContainerStyle={s.content}><Pressable onPress={()=>router.back()}><Text style={s.back}>‹  Profile</Text></Pressable><Text style={s.kicker}>YOUR ACCOUNT</Text><Text style={s.title}>Edit profile</Text><Text style={s.label}>DISPLAY NAME</Text><TextInput style={s.input} value={name} onChangeText={setName}/><Text style={s.label}>FITNESS GOAL</Text>{choices(goals,goal,setGoal)}<Text style={s.label}>EXPERIENCE</Text>{choices(levels,level,setLevel)}<Text style={s.label}>TRAINING LOCATION</Text>{choices(locations,location,setLocation)}<Text style={s.label}>DAYS PER WEEK</Text><TextInput style={s.input} value={days} onChangeText={setDays} keyboardType="number-pad"/><Text style={s.label}>SESSION LENGTH (MINUTES)</Text><TextInput style={s.input} value={duration} onChangeText={setDuration} keyboardType="number-pad"/><Text style={s.label}>CURRENT WEIGHT (KG)</Text><TextInput style={s.input} value={weight} onChangeText={setWeight} keyboardType="decimal-pad"/><Text style={s.label}>INJURIES OR LIMITATIONS</Text><TextInput style={[s.input,{height:90,textAlignVertical:'top'}]} value={limitations} onChangeText={setLimitations} multiline/><Pressable style={s.save} onPress={save} disabled={busy}><Text style={s.saveText}>{busy?'Saving…':'Save changes'}</Text></Pressable></ScrollView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:'#101411'},content:{padding:22,paddingTop:24,paddingBottom:50},back:{color:'#B8F36B',fontWeight:'700',marginBottom:25},kicker:{color:'#B8F36B',fontSize:10,letterSpacing:1.8},title:{color:'#F4F6EF',fontSize:28,fontWeight:'900',marginTop:8},label:{color:'#9BA69B',fontSize:10,fontWeight:'900',letterSpacing:1,marginTop:22,marginBottom:9},input:{backgroundColor:'#1A211C',borderWidth:1,borderColor:'#344034',borderRadius:12,padding:14,color:'#F4F6EF'},chips:{flexDirection:'row',flexWrap:'wrap',gap:8},chip:{borderWidth:1,borderColor:'#344034',borderRadius:10,padding:10},active:{backgroundColor:'#B8F36B',borderColor:'#B8F36B'},chipText:{color:'#AAB4AA',fontSize:12},activeText:{color:'#101411',fontWeight:'900'},save:{backgroundColor:'#B8F36B',padding:17,borderRadius:13,alignItems:'center',marginTop:28},saveText:{color:'#101411',fontWeight:'900'}});
