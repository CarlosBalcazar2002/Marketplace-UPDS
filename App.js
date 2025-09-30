import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import PublicarScreen from './screens/PublicarScreen'; // Importar nueva pantalla
import ExplorarScreen from './screens/ExplorarScreen';
import AcercaDeScreen from './screens/AcercaDeScreen';
import EditarArticuloScreen from './screens/EditarArticuloScreen'; // Importar pantalla de edición de artículo


// Pantallas placeholder
// const ExplorarScreen = () => <Text style={{ flex: 1, textAlign: 'center', padding: 20, fontSize: 18 }}>Pantalla Explorar</Text>;
const CarritoScreen = () => <Text style={{ flex: 1, textAlign: 'center', padding: 20, fontSize: 18 }}>Pantalla Carrito</Text>;


const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Publicar" component={PublicarScreen} options={{ title: 'Publicar Artículo' }} />
        <Stack.Screen name="Explorar" component={ExplorarScreen} />
        <Stack.Screen name="Carrito" component={CarritoScreen} />
        <Stack.Screen name="AcercaDe" component={AcercaDeScreen} options={{ headerShown: false }} />
        <Stack.Screen name="EditarArticulo" component={EditarArticuloScreen} options={{ title: 'Editar Artículo' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}