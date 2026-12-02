import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';

const HistoryScreen = () => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    // History endpoint is not available; keep local empty state for now.
    setHistory([]);
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <Text style={styles.event}>{item.event}</Text>
      <Text style={styles.date}>{item.date}</Text>
      <Text style={styles.shared}>{item.sharedWith}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {history.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No history yet</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          renderItem={renderItem}
          keyExtractor={(item, index) => (item && item.id ? item.id.toString() : index.toString())}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f4' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#666' },
  item: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#ddd' },
  event: { fontSize: 16, fontWeight: 'bold' },
  date: { fontSize: 12, color: '#666' },
  shared: { fontSize: 12, color: '#666' },
});

export default HistoryScreen;