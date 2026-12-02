import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View, TouchableOpacity } from 'react-native';
import { createWishlist, getAllUser } from '../Services';
import { scheduleEventReminder } from '../Services/notifications';
import { useRoute, useNavigation } from '@react-navigation/native';
import color from '../Utils/Colors'
import Icon from 'react-native-vector-icons/Ionicons'
import { useTheme } from '../Context/ThemeContext';

export default function CreateWishlistScreen() {
    const [title, setTitle] = useState('');
    const [date, setDate] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [privacy, setPrivacy] = useState('private');
    const [addCollaborators, setAddCollaborators] = useState([]);
    const [newCollaborator, setNewCollaborator] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const route = useRoute();
    const { type } = route.params;
    const navigation = useNavigation();
    const { isDark, theme } = useTheme();

    const handleSubmit = async () => {
        if (title.trim() === '' || date.trim() === '') {
            console.log('title atau date kosong');
            return;
        }
        try {
            await createWishlist(title, date, description, type, addCollaborators, category, privacy);
            scheduleEventReminder(title, date);
            navigation.replace('Profile');
        } catch (error) {
            console.error('Failed to create wishlist:', error);
        }
    };

    const handleInputChange = async (text) => {
        setNewCollaborator(text);
        try {
            const response = await getAllUser(text)
            const suggestions = response.data.filter((user) => {
                const username = user.username;
                return username && username.toLowerCase().includes(text.toLowerCase());
            });
            setSuggestions(suggestions);
        } catch (error) {
            console.error('Failed to fetch suggestions:', error);
        }
    };

    const handleAddCollaborator = () => {
        if (typeof newCollaborator === 'string' && newCollaborator.trim() !== '') {
            console.log('Pilih collaborator dari daftar saran');
        } else if (typeof newCollaborator === 'object' && newCollaborator.id) {
            setAddCollaborators(prev => [...prev, newCollaborator.id]);
            setNewCollaborator('');
            setSuggestions([]);
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <Text style={{ color: theme.text }}>Title</Text>
            <TextInput
                style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
                placeholder="Title"
                placeholderTextColor={theme.subtitle}
                value={title}
                onChangeText={setTitle}
            />
            <Text style={{ color: theme.text }}>Event Date</Text>
            <TextInput
                style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
                placeholder="Date(yyyy-mm-dd)"
                placeholderTextColor={theme.subtitle}
                value={date}
                onChangeText={setDate}
            />
            <Text style={{ color: theme.text }}>Description</Text>
            <TextInput
                style={[styles.textArea, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
                multiline
                placeholder="Description"
                placeholderTextColor={theme.subtitle}
                value={description}
                onChangeText={setDescription}
            />
            <Text style={{ color: theme.text }}>Category</Text>
            <TextInput
                style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
                placeholder="e.g. Birthday, Wedding"
                placeholderTextColor={theme.subtitle}
                value={category}
                onChangeText={setCategory}
            />
            <Text style={{ color: theme.text }}>Privacy</Text>
            <View style={styles.privacyRow}>
                {['private', 'public', 'collaborators'].map((opt) => (
                    <TouchableOpacity
                        key={opt}
                        style={[styles.privacyChip, privacy === opt && styles.privacyChipActive]}
                        onPress={() => setPrivacy(opt)}
                    >
                        <Text style={[styles.privacyText, { color: theme.text }, privacy === opt && styles.privacyTextActive]}>{opt}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            {type === "PERSONAL" ? (
                // Tampilkan jika type adalah "PERSONAL"
                <></>
            ) : (
                // Tampilkan jika type bukan "PERSONAL"
                <>
                    <View>
                        <Text style={[styles.detailText, { color: theme.text }]}>Collaborators</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
                            placeholder="Search collaborator"
                            placeholderTextColor={theme.subtitle}
                            value={newCollaborator}
                            onChangeText={handleInputChange}
                        />
                        <TouchableOpacity
                            style={styles.addButton}
                            onPress={handleAddCollaborator}
                        >
                            <Text style={styles.buttonText}>Add Collaborator</Text>
                        </TouchableOpacity>
                       

                        {suggestions.length>0 && suggestions.map((suggestion, index) => (
                            <TouchableOpacity
                                key={index}
                                style={styles.input}
                                onPress={() => {
                                    setAddCollaborators(prev => [...prev, suggestion.id]);
                                    setNewCollaborator('');
                                    setSuggestions([]);
                                }}
                            >
                                <View style={styles.addUser}>
                                <Icon name="person-circle-outline" size={30} ></Icon>
                                <Text style={{ color: theme.text }}>{suggestion.username}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                </>
            )}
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
        justifyContent:'center'
    },
    addButton: {
        backgroundColor: color.PRIMARY,
        padding: 10,
        borderRadius: 5,
        alignItems: 'center',
        marginTop:10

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
    addUser:{
        flexDirection:'row',
        justifyContent:'flex-start',
        alignItems:"center",

    },
    privacyRow: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    privacyChip: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#ccc',
        marginRight: 8,
    },
    privacyChipActive: {
        backgroundColor: color.PRIMARY,
        borderColor: color.PRIMARY,
    },
    privacyText: {
        color: '#333',
        fontSize: 12,
    },
    privacyTextActive: {
        color: '#fff',
    }
});
