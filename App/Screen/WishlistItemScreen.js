import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image, Modal, TextInput, Share } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { getAllItemWishlist } from '../Services';
import Icon from 'react-native-vector-icons/Ionicons'
import { useTheme } from '../Context/ThemeContext';

const WishlistItemScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { wishlistId, wishlisttitle, wishlistdate } = route.params;
    const { isDark, theme } = useTheme();
    const [items, setItems] = useState([]);
    const [claimedItems, setClaimedItems] = useState({});
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [modalVisible, setModalVisible] = useState(false);
    const [title, setTitle] = useState('');
    const [options, setOptions] = useState(['', '', '']);


    const fetchItems = async () => {
        try {
            const data = await getAllItemWishlist(wishlistId);
            setItems(data && data.data ? data.data : []);
        } catch (error) {
            console.error('Failed to fetch items:', error);
        }
    };

    useEffect(() => {
        fetchItems();
        loadLocalState();
    }, [wishlistId]);

    useFocusEffect(
        React.useCallback(() => {
            fetchItems();
        }, [wishlistId])
    );


    const handleSave = () => {
        // Handle save logic here
        console.log('Title:', title);
        console.log('Options:', options);
        setModalVisible(false);
    };

    const handleAddItem = () => {
        navigation.navigate('CreateItem-Wishlist', { wishlistId: wishlistId });
    };

    const handleCreatePoll = () => {
        // Navigasi ke layar CreatePoll
    };

    const handleShare = async () => {
        try {
            const itemLines = items.map((it) => `- ${it.name} (${it.price})`).join('\n');
            await Share.share({
                title: wishlisttitle,
                message: `${wishlisttitle}\n${wishlistdate}\n\n${itemLines}`,
            });
        } catch (error) {
            console.error('Failed to share wishlist:', error);
        }
    };

    const loadLocalState = async () => {
        try {
            const claimedRaw = await AsyncStorage.getItem(`claimed_${wishlistId}`);
            if (claimedRaw) setClaimedItems(JSON.parse(claimedRaw));
            const commentsRaw = await AsyncStorage.getItem(`comments_${wishlistId}`);
            if (commentsRaw) setComments(JSON.parse(commentsRaw));
        } catch (e) {
            console.error('Failed to load local state:', e);
        }
    };

    const persistClaimed = async (next) => {
        try { await AsyncStorage.setItem(`claimed_${wishlistId}`, JSON.stringify(next)); } catch (e) {}
    };
    const persistComments = async (next) => {
        try { await AsyncStorage.setItem(`comments_${wishlistId}`, JSON.stringify(next)); } catch (e) {}
    };

    const toggleClaimed = (id) => {
        setClaimedItems(prev => {
            const next = { ...prev, [id]: !prev[id] };
            persistClaimed(next);
            return next;
        });
    };

    const renderGridItem = ({ item }) => (
        <TouchableOpacity style={styles.itemContainer} onPress={() => toggleClaimed(item.id)}>
            <Image
                source={require('./../../assets/images/coin.jpg')}
                style={styles.itemImage}
                resizeMode="cover"
            />
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemPrice}>{item.price}</Text>
            {item.targetPrice && Number(item.price) <= Number(item.targetPrice) && (
                <View style={styles.priceBadge}>
                    <Text style={styles.priceBadgeText}>Good price</Text>
                </View>
            )}
            {claimedItems[item.id] && (
                <View style={styles.claimedBadge}>
                    <Text style={styles.claimedText}>Claimed</Text>
                </View>
            )}
        </TouchableOpacity>
    );

    const renderStaticItem = () => (
        <TouchableOpacity style={styles.itemContainer}
            onPress={handleAddItem}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, justifyContent: 'center' }}>
                <Icon name="add-outline" />
                <Text>Add Item</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.containerText}>
                <Text style={[styles.title, { color: theme.text }]}>{wishlisttitle}<Icon style={styles.title} name="people-outline"/></Text>
                <Text style={[styles.date, { color: theme.subtitle }]}>{wishlistdate}</Text>
            </View>


            {items.length === 0 ? (
                <View style={{ alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <Text style={styles.subtitle}>No items yet</Text>
                    <TouchableOpacity style={styles.addItemContainer} onPress={handleAddItem}>
                        <Text style={styles.addItemText}>+ Add Item</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <>
                    {/* onPress={() => setModalVisible(true)} */}
                    <View style={styles.actionsRow}>
                        <TouchableOpacity style={styles.createPollButton} onPress={handleShare}>
                            <Icon name="share-social-outline" color="#fff"></Icon>
                            <Text style={styles.createPollButtonText}>Share</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.createPollButton} onPress={() => setModalVisible(true)}>
                            <Icon name="hand-right-outline" color="#fff"></Icon>
                            <Text style={styles.createPollButtonText}>Create Poll</Text>
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        data={[...items, { id: 'static', name: 'name', price: 'harga' }]}
                        renderItem={({ item }) => (item.id !== 'static' ? renderGridItem({ item }) : renderStaticItem())}
                        keyExtractor={(item) => item.id.toString()}
                        numColumns={2}
                        contentContainerStyle={styles.itemList}
                    />
                </>
            )}

            <View style={styles.commentsSection}>
                <Text style={styles.commentsTitle}>Comments</Text>
                {comments.length === 0 ? (
                    <Text style={styles.noComments}>No comments yet</Text>
                ) : (
                    comments.map((c, i) => (
                        <View key={i} style={styles.commentItem}>
                            <Text style={styles.commentText}>{c}</Text>
                        </View>
                    ))
                )}
                <View style={styles.commentInputRow}>
                    <TextInput
                        style={styles.commentInput}
                        placeholder="Add a comment..."
                        value={newComment}
                        onChangeText={setNewComment}
                    />
                    <TouchableOpacity
                        style={styles.commentButton}
                        onPress={() => {
                            if (newComment.trim() !== '') {
                                setComments(prev => {
                                    const next = [...prev, newComment.trim()];
                                    persistComments(next);
                                    return next;
                                });
                                setNewComment('');
                            }
                        }}
                    >
                        <Text style={styles.commentButtonText}>Send</Text>
                    </TouchableOpacity>
                </View>
            </View>
            <View style={styles.modal}></View>
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={[styles.modalView, { position: 'absolute', bottom: 170, left: -10, right: -10 }]}>
                    <TextInput
                        style={styles.input}
                        placeholder={wishlisttitle}
                        value={wishlisttitle}
                        editable={false}
                        selectTextOnFocus={false}
                        contextMenuHidden={true}
                    />
                    {options.map((option, index) => (
                        <TextInput
                            key={index}
                            style={styles.input}
                            placeholder={`Option ${index + 1}`}
                            onChangeText={(text) => {
                                const newOptions = [...options];
                                newOptions[index] = text;
                                setOptions(newOptions);
                            }}
                            value={option}
                        />
                    ))}
                    <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                        <Text>Save</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
                        <Text>Close</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    containerText: {
        alignItems: 'center'
    }
    ,
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 10
    },
    date: {
        fontSize: 14,
        fontWeight: 'bold',
        marginTop: 3,
    },
    subtitle: {
        fontSize: 28,
    },
    addItemContainer: {
        backgroundColor: '#1FAD66',
        padding: 10,
        borderRadius: 20,
        marginTop: 20,
        alignItems: 'center',
        width: 150,
    },
    addItemText: {
        color: 'white',
        fontSize: 18,
    },
    itemList: {
        justifyContent: 'center',
        alignItems: 'center'
    },
    itemContainer: {
        borderRadius: 5,
        margin: 5,
        width: 153,
        borderWidth: 1,
        backgroundColor: 'white'
    },
    itemImage: {
        width: '100%',
        height: 150,
        borderRadius: 5,
        marginBottom: 5,
    },
    itemName: {
        textAlign: 'center',
        fontSize: 16,
        fontWeight: 'bold',
    },
    itemPrice: {
        textAlign: 'center',
        fontSize: 14,
        color: '#666',
    },
    claimedBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: '#1FAD66',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
    },
    claimedText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
    },
    priceBadge: {
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: '#FF9800',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 8,
    },
    priceBadgeText: {
        color: '#fff',
        fontSize: 9,
        fontWeight: 'bold',
    },
    commentsSection: {
        padding: 12,
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    commentsTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    noComments: {
        color: '#999',
        fontSize: 12,
        marginBottom: 8,
    },
    commentItem: {
        paddingVertical: 4,
    },
    commentText: {
        fontSize: 13,
        color: '#333',
    },
    commentInputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },
    commentInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 6,
        paddingHorizontal: 8,
        height: 36,
        marginRight: 8,
    },
    commentButton: {
        backgroundColor: '#1FAD66',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 6,
    },
    commentButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    actionsRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    createPollButton: {
        margin: 10,
        backgroundColor: '#1FAD66',
        padding: 5,
        borderRadius: 10,
        width: 135,
        justifyContent: 'space-around',
        flexDirection: 'row',
        alignItems: 'center'
    },
    createPollButtonText: {
        color: 'white',
        fontSize: 14,
        textAlign: 'center'
    },

    //modal

    modal: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        height: 'auto'
    },
    button: {
        borderWidth: 1,
        padding: 10,
        marginBottom: 10,
    },
    modalView: {
        margin: 25,
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 35,
        alignItems: 'center',
        justifyContent: 'center'
    },
    input: {
        borderWidth: 1,
        borderColor: 'gray',
        borderRadius: 5,
        padding: 10,
        marginBottom: 10,
        width: '100%',
    },
    saveButton: {
        backgroundColor: 'blue',
        padding: 10,
        borderRadius: 5,
        marginTop: 20,
    },
    closeButton: {
        backgroundColor: 'red',
        padding: 10,
        borderRadius: 5,
        marginTop: 10,
    },
});

export default WishlistItemScreen;
