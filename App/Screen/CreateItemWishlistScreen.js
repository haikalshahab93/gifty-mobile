import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View, TouchableOpacity,Modal,Pressable } from 'react-native';
import { createItemWishlist} from '../Services';
import { useRoute,useNavigation } from '@react-navigation/native';
import colors from '../Utils/Colors'
import { useTheme } from '../Context/ThemeContext';

export default function CreateItemWishlistScreen() {
    const [productLink, setProductLink] = useState('');
    const [itemName, setItemName] = useState('');
    const [price, setPrice] = useState('');
    const [targetPrice, setTargetPrice] = useState('');
    const [detail, setDetail] = useState('');
    const route = useRoute();
    const {wishlistId} = route.params;
    const navigation = useNavigation(); 
    const { isDark, theme } = useTheme();
   

    const handleSubmit = async () => {
        if (itemName.trim() === '' || price.trim() === '') {
            console.log('item name atau price kosong');
            return;
        }
        try {
            await createItemWishlist(productLink, itemName, price, detail, wishlistId, targetPrice);
            navigation.goBack();
        } catch (error) {
            console.error('Failed to create item:', error);
        }
    };
    
    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <TextInput
                style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
                placeholder="Product Link"
                placeholderTextColor={theme.subtitle}
                value={productLink}
                onChangeText={setProductLink}
            />
            <TextInput
                style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
                placeholder="Item Name"
                placeholderTextColor={theme.subtitle}
                value={itemName}
                onChangeText={setItemName}
            />
            <TextInput
                style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
                placeholder="Price"
                placeholderTextColor={theme.subtitle}
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
            />
            <TextInput
                style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
                placeholder="Target Price (optional)"
                placeholderTextColor={theme.subtitle}
                value={targetPrice}
                onChangeText={setTargetPrice}
                keyboardType="numeric"
            />
            <TextInput
                style={[styles.textArea, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
                multiline
                placeholder="Detail"
                placeholderTextColor={theme.subtitle}
                value={detail}
                onChangeText={setDetail}
            />

            <TouchableOpacity
                style={[styles.addButton, { backgroundColor: theme.primary }]}
                onPress={handleSubmit}
            >
                <Text style={styles.buttonText}>Add Wishlist</Text>
            </TouchableOpacity>
        </View>



    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    input: {
        height: 40,
        borderColor: 'gray',
        borderWidth: 1,
        borderRadius: 5,
        marginBottom: 10,
        paddingHorizontal: 10,
    },
    addButton: {
        marginTop:10,
        backgroundColor: colors.PRIMARY,
        padding: 20,
        borderRadius: 8,
        alignItems: 'center',
    },
    buttonText: {
        color: 'white',
        fontWeight: 'bold',
    },
    textArea: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        padding: 10,
        height: 150,
        textAlignVertical: 'top',
    },
});
