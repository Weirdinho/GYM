import { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
export default function SignIn() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'login'|'signup'>('login');
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!email.trim() || !password) return Alert.alert('Missing details', 'Enter your email and password.');
    setBusy(true);
    try { if (mode === 'login') await signIn(email.trim(), password); else await signUp(name.trim(), email.trim(), password); router.replace('/(tabs)'); }
    catch (e) { Alert.alert('Could not continue', e instanceof Error ? e.message : 'Please try again.'); }
    finally { setBusy(false); }
  };
  return <KeyboardAvoidingView style={s.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
    <Text style={s.brand}>REPWISE<Text style={s.dot}>.</Text></Text><Text style={s.eyebrow}>YOUR TRAINING. YOUR DATA. YOUR PACE.</Text>
    <Text style={s.title}>{mode === 'login' ? 'Welcome back.' : 'Build your account.'}</Text><Text style={s.muted}>A smarter way to train, track and improve.</Text>
    {mode === 'signup' && <TextInput style={s.input} placeholder="Full name" placeholderTextColor="#7B857C" value={name} onChangeText={setName} autoCapitalize="words" />}
    <TextInput style={s.input} placeholder="Email address" placeholderTextColor="#7B857C" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
    <TextInput style={s.input} placeholder="Password (8+ characters)" placeholderTextColor="#7B857C" value={password} onChangeText={setPassword} secureTextEntry />
    <Pressable style={s.primary} onPress={submit} disabled={busy}>{busy ? <ActivityIndicator color="#101411" /> : <Text style={s.primaryText}>{mode === 'login' ? 'Sign in' : 'Create account'}</Text>}</Pressable>
    <Pressable onPress={() => setMode(mode === 'login' ? 'signup' : 'login')}><Text style={s.switch}>{mode === 'login' ? "New to REPWISE? Create an account" : 'Already have an account? Sign in'}</Text></Pressable>
  </ScrollView></KeyboardAvoidingView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:'#101411'},content:{flexGrow:1,justifyContent:'center',padding:26},brand:{fontSize:32,fontWeight:'900',letterSpacing:2,color:'#F4F6EF'},dot:{color:'#B8F36B'},eyebrow:{color:'#B8F36B',fontSize:10,letterSpacing:2,marginTop:10,marginBottom:48},title:{fontSize:34,fontWeight:'800',color:'#F4F6EF'},muted:{fontSize:15,color:'#98A198',marginTop:8,marginBottom:30},input:{backgroundColor:'#1A211C',borderWidth:1,borderColor:'#303A31',borderRadius:14,padding:17,color:'#F4F6EF',marginBottom:13,fontSize:15},primary:{backgroundColor:'#B8F36B',padding:18,borderRadius:14,alignItems:'center',marginTop:8},primaryText:{fontWeight:'800',color:'#101411',fontSize:16},switch:{color:'#B8F36B',textAlign:'center',marginTop:24,fontWeight:'600'}});
