import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/Home';
import TasksScreen from '../screens/Tasks';
import CalendarScreen from '../screens/Calendar';
import DevotionsScreen from '../screens/Devotions';
import BudgetScreen from '../screens/Budget';
import MealsScreen from '../screens/Meals';
import ChatScreen from '../screens/Chat';
import SettingsScreen from '../screens/Settings';

export type RootTabParamList = {
  Home: undefined;
  Tasks: undefined;
  Calendar: undefined;
  Devotions: undefined;
  Budget: undefined;
  Meals: undefined;
  Chat: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function RootNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Tasks" component={TasksScreen} />
      <Tab.Screen name="Calendar" component={CalendarScreen} />
      <Tab.Screen name="Devotions" component={DevotionsScreen} />
      <Tab.Screen name="Budget" component={BudgetScreen} />
      <Tab.Screen name="Meals" component={MealsScreen} />
      <Tab.Screen name="Chat" component={ChatScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}