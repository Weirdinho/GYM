import { Tabs } from 'expo-router';
import { Activity, Dumbbell, UserRound, House } from 'lucide-react-native';
export default function TabLayout() {
  return <Tabs screenOptions={{ headerShown:false, tabBarStyle:{backgroundColor:'#171E19',borderTopColor:'#303A31',height:84,paddingTop:10,paddingBottom:22},tabBarActiveTintColor:'#B8F36B',tabBarInactiveTintColor:'#778178',tabBarLabelStyle:{fontSize:11,fontWeight:'600'} }}>
    <Tabs.Screen name="index" options={{title:'Home',tabBarIcon:({color,size})=><House color={color} size={size}/>}}/>
    <Tabs.Screen name="workouts" options={{title:'Workouts',tabBarIcon:({color,size})=><Activity color={color} size={size}/>}}/>
    <Tabs.Screen name="exercises" options={{title:'Exercises',tabBarIcon:({color,size})=><Dumbbell color={color} size={size}/>}}/>
    <Tabs.Screen name="profile" options={{title:'Profile',tabBarIcon:({color,size})=><UserRound color={color} size={size}/>}}/>
  </Tabs>;
}
