import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

export default function IndexScreen() {
  return (
    <View style={styles.container}>
      <Text variant="headlineMedium">GigFlow</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
