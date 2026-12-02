import React from 'react';
import MainNavigator from './App/Navigations/MainNavigator';
import { StyleSheet, View } from 'react-native';
import { AuthProvider } from './App/Context/AuthContext';
import { ThemeProvider } from './App/Context/ThemeContext';

const App = () => {
  return (
    <AuthProvider>
      <ThemeProvider>
        <View style={styles.container}>
          <MainNavigator />
        </View>
      </ThemeProvider>
    </AuthProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});


export default App;