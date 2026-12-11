import { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { api } from '../../src/lib/api';
import { useAuth } from '../../src/context/AuthContext';
type Summary={plans:any[];sessions:any[];measurements:any[]};
export default function Home() {
  const {user}=useAuth(); const [data,setData]=useState<Summary>({plans:[],sessions:[],measurements:[]}); const [busy,setBusy]=useState(true);
  const load=useCallback(async()=>{try{const [p,w,m]=await Promise.all([api<{plans:any[]}>('/api/plans'),api<{sessions:any[]}>('/api/workouts'),api<{measurements:any[]}>('/api/progress')]);setData({plans:p.plans||[],sessions:w.sessions||[],measurements:m.measurements||[]});}catch{}finally{setBusy(false);}},[]);
  useFocusEffect(useCallback(()=>{load();},[load]));
  const latest=data.sessions[0]; const weight=user?.profile?.weightKg;
  return <ScrollView style={s.page} contentContainerStyle={s.content} refreshControl={<RefreshControl refreshing={busy} onRefresh={load} tintColor="#B8F36B"/>}>
    <Text style={s.brand}>REPWISE<Text style={{color:'#B8F36B'}}>.</Text></Text><Text style={s.greeting}>Good to see you, {user?.name?.split(' ')[0]||'athlete'}.</Text><Text style={s.muted}>Small improvements. Stronger every week.</Text>
    <View style={s.hero}><Text style={s.label}>YOUR TRAINING SNAPSHOT</Text><Text style={s.heroTitle}>Show up. Put in the work.</Text><Text style={s.heroCopy}>Your next session is one decision away.</Text></View>
    <View style={s.grid}><View style={s.stat}><Text style={s.number}>{data.sessions.length}</Text><Text style={s.statLabel}>WORKOUTS</Text></View><View style={s.stat}><Text style={s.number}>{data.plans.length}</Text><Text style={s.statLabel}>SAVED PLANS</Text></View><View style={s.stat}><Text style={s.number}>{weight ? `${weight}kg` : '—'}</Text><Text style={s.statLabel}>BODY WEIGHT</Text></View></View>
    <Text style={s.section}>Your latest session</Text><View style={s.card}>{busy?<ActivityIndicator color="#B8F36B"/>:latest?<><Text style={s.cardTitle}>{latest.planTitle||latest.title||'Workout completed'}</Text><Text style={s.muted}>{new Date(latest.completedAt).toLocaleDateString()} · {latest.metrics?.totalSets||0} sets</Text></>:<Text style={s.muted}>No completed workouts yet. Your training history will appear here.</Text>}</View>
    <Text style={s.section}>Keep your momentum</Text><View style={s.card}><Text style={s.cardTitle}>Consistency beats intensity.</Text><Text style={s.muted}>Log each session and use your progress to guide the next one.</Text></View>
  </ScrollView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:'#101411'},content:{padding:22,paddingBottom:40},brand:{fontSize:18,fontWeight:'900',letterSpacing:2,color:'#F4F6EF',marginTop:14},greeting:{fontSize:28,fontWeight:'800',color:'#F4F6EF',marginTop:28},muted:{color:'#98A198',fontSize:14,marginTop:7,lineHeight:21},hero:{backgroundColor:'#202B20',borderRadius:22,padding:22,marginTop:28,borderWidth:1,borderColor:'#354535'},label:{color:'#B8F36B',fontSize:10,letterSpacing:1.5,fontWeight:'800'},heroTitle:{color:'#F4F6EF',fontSize:24,fontWeight:'800',marginTop:15},heroCopy:{color:'#AEB8AE',marginTop:8},grid:{flexDirection:'row',gap:10,marginTop:14},stat:{flex:1,backgroundColor:'#1A211C',padding:15,borderRadius:16},number:{fontSize:22,fontWeight:'800',color:'#F4F6EF'},statLabel:{fontSize:9,color:'#98A198',letterSpacing:1,marginTop:7},section:{fontSize:19,fontWeight:'800',color:'#F4F6EF',marginTop:28,marginBottom:12},card:{backgroundColor:'#1A211C',borderRadius:16,padding:18,borderWidth:1,borderColor:'#303A31'},cardTitle:{fontSize:16,fontWeight:'700',color:'#F4F6EF'}});
