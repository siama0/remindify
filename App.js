import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Switch } from 'react-native';
import { useState } from 'react';
import { Swipeable, GestureHandlerRootView } from 'react-native-gesture-handler';
import * as Location from 'expo-location';
import Feather from '@expo/vector-icons/Feather';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';


const App = () => {
    // Dynamic week generation
    const today = new Date();
    const dayIndex = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((dayIndex + 6) % 7));
    const week = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);
        return {
        label: date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
        date: date.getDate(),
        iso: date.toISOString().split('T')[0],
        isToday: date.toDateString() === today.toDateString(),
        };
    });

    // State
    const [modalVisible, setModalVisible] = useState(false);
    const [modalType, setModalType] = useState(''); // 'location' or 'schedule'
    const [selectedDate, setSelectedDate] = useState(null);
    const [title, setTitle] = useState('');
    const [notes, setNotes] = useState('');
    const [useLocation, setUseLocation] = useState(false);
    const [latitude, setLatitude] = useState('');
    const [longitude, setLongitude] = useState('');
    const [locations, setLocations] = useState([]);
    const [schedules, setSchedules] = useState([]);

    // Location toggle
    const handleToggleLocation = async (value) => {
        setUseLocation(value);
        if (value) {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;
        let loc = await Location.getCurrentPositionAsync({});
        setLatitude(loc.coords.latitude.toString());
        setLongitude(loc.coords.longitude.toString());
        } else {
        setLatitude('');
        setLongitude('');
        }
    };

    // Save location
    const handleCreateLocation = () => {
        if (!title) return;
        const newLocation = {
        title,
        latitude: useLocation ? latitude : '0000000',
        longitude: useLocation ? longitude : '0000000',
        };
        setLocations([...locations, newLocation]);
        setTitle('');
        setUseLocation(false);
        setLatitude('');
        setLongitude('');
        setModalVisible(false);
    };

    // delete location
    const handleDeleteLocation = (index) => {
      const updated = [...locations];
      updated.splice(index, 1);
      setLocations(updated);
    };    

    // Save schedule
    const handleSaveSchedule = () => {
        if (!title || !selectedDate) return;
        const newSchedule = { date: selectedDate, title, notes };
        const updated = schedules.filter(s => s.date !== selectedDate);
        setSchedules([...updated, newSchedule]);
        setTitle('');
        setNotes('');
        setSelectedDate(null);
        setModalVisible(false);
    };

  return (
    <ScrollView style={css.screen}>

      {/* 🟦 SCHEDULE SECTION */}
      <View style={css.div}>
        <Text style={css.h3}>SCHEDULES</Text>
        {/* Header */}
        <View style={[css.calendarHeader, {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}]}>
          <Text style={css.h1}>{today.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}</Text>
          <View>
            <Text style={[css.h2, { color: '#808080' }]}>
              {today.toLocaleDateString('en-US', { month: 'long' })} {today.getDate()}
            </Text>
            <Text style={[css.h2, { color: '#808080' }]}>{today.getFullYear()}</Text>
          </View>
        </View>

        {/* Week Strip */}
        <View style={css.calendarStrip}>
          {week.map((day, i) => (
            <TouchableOpacity key={i} onPress={() => { setModalType('schedule'); setSelectedDate(day.iso); const existing = schedules.find(s => s.date === day.iso); setTitle(existing?.title || ''); setNotes(existing?.notes || ''); setModalVisible(true);}}>
                <View style={[css.dateBox, {alignItems: 'center'}]}>
                    <Text style={[css.h2, { color: schedules.find(s => s.date === day.iso) ? '#111' : '#808080' }]}>{day.date}</Text>
                    <Text style={css.p}>{day.label}</Text>
                    {schedules.find(s => s.date === day.iso) && <View style={css.dot} />}
                </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 🟨 MODAL SECTION */}
      <Modal visible={modalVisible} animationType="slide" transparent={true} onRequestClose={() => setModalVisible(false)}>
        <View style={css.modal}>
          <View style={css.modalBox}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: '#fff' }}>
                {modalType === 'location' ? 'CREATE LOCATION' : 'CREATE SCHEDULE'}
              </Text>
              <TouchableOpacity style={{backgroundColor: '#fff', width: 35, height: 35, borderRadius: 100, alignItems: 'center', justifyContent: 'center'}} onPress={modalType === 'location' ? handleCreateLocation : handleSaveSchedule}><MaterialIcons name="done" size={20} color="#111" /></TouchableOpacity>
            </View>
            {/* Title input */}
            <TextInput style={css.textInput} placeholder='Title' placeholderTextColor="#808080"  value={title} onChangeText={setTitle}/>
            {/* Conditional Notes or Location Toggle */}
            {modalType === 'schedule' ? (
              <TextInput style={css.textInput} placeholder='Notes' placeholderTextColor="#808080" value={notes} onChangeText={setNotes} />
            ) : (
              <View style={{ paddingVertical: 30, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <Text style={[css.h3, { color: '#808080' }]}>Use Current Location</Text>
                <Switch value={useLocation} onValueChange={handleToggleLocation} trackColor={{ false: '#ccc', true: '#fff' }} thumbColor={useLocation ? '#fff' : '#888'}/>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* 🟩 LOCATION SECTION */}
      <View style={css.div}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={css.h3}>LOCATIONS</Text>
          <TouchableOpacity style={{backgroundColor: '#111', width: 35, height: 35, borderRadius: 100, alignItems: 'center', justifyContent: 'center'}} onPress={() => {setModalType('location'); setTitle(''); setUseLocation(false); setModalVisible(true);}}><Feather name="plus" size={20} color="#fff" /></TouchableOpacity>
        </View>
        {/* Location List */}
        <View>
          {locations.map((loc, i) => (
            <Swipeable key={i} renderLeftActions={() => (
              <TouchableOpacity style={{marginTop: 5,}} onPress={() => handleDeleteLocation(i)}><MaterialIcons name="delete" size={24} color="black" paddingHorizontal= {20}/></TouchableOpacity>
            )}>
            <View>
              <View style={css.subDiv}>
                <Text style={css.h2}>{loc.title}</Text>
                <View>
                  <Text style={css.p}>Latitude: {loc.latitude}</Text>
                  <Text style={css.p}>Longitude: {loc.longitude}</Text>
                </View>
              </View>
            </View>
            <View style={css.separator}></View>
            </Swipeable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};
export default function Main() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <App />
    </GestureHandlerRootView>
  );
}


const css = StyleSheet.create({
    screen: {paddingHorizontal: 20, paddingVertical: 50},
    h1: {fontSize: 65, fontWeight: 700 ,color: '#111'},
    h2: {fontSize: 25, fontWeight: 500, color: '#111'},
    h3: {fontSize: 12.5, fontWeight: 600, color: '#111'},
    p: {fontSize: 12.5, fontWeight: 600, color: '#808080'},

    calendarStrip: {flex: 1, flexDirection: 'row', justifyContent: 'space-between'},
    dot: {width: 10, height: 10, borderRadius: 10, backgroundColor: 'red',},
      

    separator: {marginVertical: 10, borderBottomWidth: 1, borderColor: "#808080", borderStyle: "dashed" },
    div: {paddingTop: 75},
    subDiv: {flex: 1, flexDirection: 'row', justifyContent: 'space-between'},

    modal: {flex: 1, justifyContent: 'center', alignItems: 'center'},
    modalBox: { backgroundColor: '#111', color: '#fff', paddingVertical: 50, paddingHorizontal: 20, width: '90%',}, 
    textInput: { fontSize: 25, fontWeight: 500, color: '#fff', borderBottomWidth: 1, borderColor: '#fff'}
})