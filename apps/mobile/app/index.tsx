import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
export default function Index() {
  const { user, loading } = useAuth();
  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#101411' }}><ActivityIndicator color="#B8F36B" size="large" /></View>;
  return <Redirect href={user ? '/(tabs)' : '/sign-in'} />;
}
