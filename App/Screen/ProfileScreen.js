import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, SafeAreaView, FlatList, Modal, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { fetchWishlist, deleteWishlist, updateUsernameInDatabase } from '../Services';
import { useNavigation } from '@react-navigation/native';
import { logoutUser } from '../Services';
import { useAuth } from '../Context/AuthContext';
import Icon from 'react-native-vector-icons/Ionicons'
import { useTheme } from '../Context/ThemeContext';

export default function ProfileScreen() {
  const [selectedTab, setSelectedTab] = useState('PERSONAL');
  const [modalVisible, setModalVisible] = useState(false);
  const [wishlistData, setWishlistData] = useState([]);
  const navigation = useNavigation();
  const { setIsLoggedIn, setloading, setUser, user } = useAuth()
  const { isDark, toggleDark } = useTheme();
  const [selectedWishlistId, setSelectedWishlistId] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [avatarUri, setAvatarUri] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editUsername, setEditUsername] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchWishlist();
        const list = data && data.data ? data.data : [];
        setWishlistData(list);
        await AsyncStorage.setItem('cachedWishlists', JSON.stringify(list));
      } catch (error) {
        console.error('Failed to fetch wishlist:', error);
        try {
          const cached = await AsyncStorage.getItem('cachedWishlists');
          if (cached) setWishlistData(JSON.parse(cached));
        } catch (e) {
          console.error('Failed to load cached wishlists:', e);
        }
      }
    };
    fetchData();
  }, [selectedTab, modalVisible]);

  const pickAvatar = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) return;
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7 });
      if (!result.canceled && result.assets && result.assets.length) {
        const uri = result.assets[0].uri;
        setAvatarUri(uri);
        await AsyncStorage.setItem('avatarUri', uri);
      }
    } catch (e) {
      console.error('Failed to pick avatar:', e);
    }
  };

  useEffect(() => {
    const loadAvatar = async () => {
      try {
        const uri = await AsyncStorage.getItem('avatarUri');
        if (uri) setAvatarUri(uri);
      } catch (e) {}
    };
    loadAvatar();
  }, []);

  const handleDelete = async () => {
    try {
      await deleteWishlist(selectedWishlistId);
      const data = await fetchWishlist();
      setWishlistData(data && data.data ? data.data : []);
    } catch (error) {
      console.error('Failed to delete wishlist:', error);
    } finally {
      setModalVisible(false);
    }
  };

  const handleLogout = async () => {
    const response = await logoutUser(setIsLoggedIn, setloading, setUser);
    if (response.success) {
    } else {
      console.log(response.message);
    }
  };

  const renderWishlistItem = ({ item }) => (
    <TouchableOpacity style={styles.wishlistItem} onPress={() => navigation.navigate('Wishlist-Item', { wishlistId: item.id, wishlisttitle: item.title, wishlistdate: item.eventDate })}>
      <Image source={require('./../../assets/images/coin.jpg')} style={styles.wishlistImage} />
      <View style={{ justifyContent:'space-between', flexDirection:'row', width:153}}>
        <Text style={{ textAlign: 'left' }}>{item.title}</Text>
        <TouchableOpacity style={styles.optionsButton} onPress={() => {
          setSelectedWishlistId(item.id);
          setModalVisible(true);
        }}>
          <Text style={styles.textModal}>
            <Icon name="ellipsis-vertical-outline"></Icon>
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const matchesSearch = (item) => {
    if (!searchText.trim()) return true;
    const q = searchText.toLowerCase();
    return (item.title || '').toLowerCase().includes(q) || (item.description || '').toLowerCase().includes(q);
  };
  const personalData = wishlistData.filter(item => item.type === 'PERSONAL' && matchesSearch(item));
  const collaborativeData = wishlistData.filter(item => item.type === 'COLLABORATIVE' && matchesSearch(item));
  const data = selectedTab === 'PERSONAL' ? personalData : collaborativeData;

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.profileContainer}>
        <TouchableOpacity onPress={pickAvatar}>
          <Image source={avatarUri ? { uri: avatarUri } : require('./../../assets/images/coin.jpg')} style={[styles.image, styles.circularImage]} />
        </TouchableOpacity>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.username}>{user.username}</Text>
        <TouchableOpacity style={styles.editProfileBtn} onPress={() => { setEditUsername(user.username || ''); setEditModalVisible(true); }}>
          <Text style={styles.editProfileText}>Edit Profile</Text>
        </TouchableOpacity>
        <View style={styles.followContainer}>
          <Text style={styles.followText}>100 Followers</Text>
          <Text style={styles.followText}>50 Following</Text>
        </View>

        <TextInput
          style={[styles.searchInput, isDark && styles.searchInputDark]}
          placeholder="Search wishlist..."
          placeholderTextColor={isDark ? '#aaa' : '#888'}
          value={searchText}
          onChangeText={setSearchText}
        />
        <TouchableOpacity style={styles.themeToggle} onPress={toggleDark}>
          <Text style={styles.themeToggleText}>{isDark ? '☀️ Light' : '🌙 Dark'}</Text>
        </TouchableOpacity>
        <View style={styles.tabContainer}>
          <TouchableOpacity style={[styles.tab, selectedTab === 'PERSONAL' && styles.activeTab]} onPress={() => setSelectedTab('PERSONAL')}>
            <Text style={[styles.tabText, selectedTab === 'PERSONAL' && styles.activeTabText, { userSelect: 'auto' }]}>PERSONAL</Text>

          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, selectedTab === 'COLLABORATIVE' && styles.activeTab]} onPress={() => setSelectedTab('COLLABORATIVE')}>
            <Text style={[styles.tabText, selectedTab === 'COLLABORATIVE' && styles.activeTabText, { userSelect: 'auto' }]}>COLLABORATIVE</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={data}
          numColumns={2}
          renderItem={renderWishlistItem}
          keyExtractor={item => item.id.toString()}
          style={styles.wishlistContainer}
        />
      </View>

      <View style={styles.bottomMenu}>
        <TouchableOpacity style={styles.bottomMenuItem} onPress={() => { /* Handle User */ }}>
          <Icon name="person-outline" size={20} color="green" />
          <Text>User</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.bottomMenuItem} onPress={() => navigation.navigate('Button-Wishlist')}>
          <Icon name="add-outline" size={20} color="green" />
          <Text>AddList</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.bottomMenuItem} onPress={() => navigation.navigate('History')}>
          <Icon name="documents-outline" size={20} color="green" />
          <Text>History</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.bottomMenuItem} onPress={handleLogout}>
          <Icon name="log-out-outline" size={20} color="green" />
          <Text>Logout</Text>
        </TouchableOpacity>
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalView}>
          <Text style={styles.modalTitle}>Edit Profile</Text>
          <TextInput
            style={styles.input}
            placeholder="Username"
            value={editUsername}
            onChangeText={setEditUsername}
          />
          <TouchableOpacity
            style={styles.modalButton}
            onPress={async () => {
              if (editUsername.trim() === '') return;
              try {
                await updateUsernameInDatabase(editUsername, setloading, setUser);
                setEditModalVisible(false);
              } catch (e) {
                console.error('Failed to update username:', e);
              }
            }}
          >
            <Text>Save</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.modalButton} onPress={() => setEditModalVisible(false)}>
            <Text>Close</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(!modalVisible)}
      >
        <View style={styles.modalView}>
          <TouchableOpacity style={styles.modalButton}>
            <Text>Edit Wishlist</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.modalButton} onPress={handleDelete}>
            <Text>Delete Wishlist</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.modalButton}>
            <Text>Mark as Done</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.modalButton} onPress={() => setModalVisible(false)}>
            <Text>Close Modal</Text>
          </TouchableOpacity>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f4f4',
  },
  containerDark: {
    backgroundColor: '#121212',
  },
  searchInputDark: {
    backgroundColor: '#1e1e1e',
    borderColor: '#333',
    color: '#fff',
  },
  themeToggle: {
    alignSelf: 'flex-end',
    marginBottom: 8,
    padding: 6,
  },
  themeToggleText: {
    fontSize: 14,
    color: '#1FAD66',
  },
  editProfileBtn: {
    marginTop: 6,
    marginBottom: 8,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#1FAD66',
  },
  editProfileText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  profileContainer: {
    alignItems: 'center',
    padding: 20,
  },
  image: {
    width: 50,
    height: 50,
    marginBottom: 20,
  },
  circularImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: 'hidden',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  username: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
  },
  followContainer: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  followText: {
    marginRight: 20,
    fontSize: 16,
    color: '#666',
    fontWeight: 'bold',
  },
  wishlistContainer: {
    width: '100%',
    marginBottom: 20,
  },
  wishlistItem: {
    flex: 1,
    paddingTop: 10,
    margin: 5,
    borderRadius: 5,
    overflow: 'hidden',
  },
  wishlistImage: {
    width: 153,
    height: 129,
  },
  searchInput: {
    width: '100%',
    height: 40,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    paddingTop: 10,
  },
  tab: {
    padding: 5,
  },
  tabText: {
    fontSize: 16,
    color: '#007bff',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#007bff',
  },
  activeTabText: {
    color: '#007bff',
    fontWeight: 'bold',
  },
  optionsButton: {
    top:3,
    right: 3,
  },
  bottomMenu: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    paddingVertical: 10,
  },
  bottomMenuItem: {
    flex: 1,
    alignItems: 'center',
  },
  textModal: {
    textAlignVertical: 'auto',
    fontWeight: "bold",
    fontSize: 14
  },
  modalView: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalButton: {
    backgroundColor: 'white',
    borderRadius: 5,
    padding: 4,
    marginVertical: 1,
    alignItems: 'left',
  },
  modalButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});
