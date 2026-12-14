import React from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { usePageTitle } from '@visin/frontend-core';
import ProfileTab from '../components/tabs/ProfileTab';
import GroupsTab from '../components/tabs/GroupsTab';
import ApiKeysTab from '../components/tabs/ApiKeysTab';
import ConnectionsTab from '../components/tabs/ConnectionsTab';
import ToolUsageTab from '../components/tabs/ToolUsageTab';
import AnalystTab from '../components/tabs/AnalystTab';

const sections = [
  { path: 'profile', title: 'Profile', View: ProfileTab },
  { path: 'groups', title: 'Groups', View: GroupsTab },
  { path: 'api-keys', title: 'API keys', View: ApiKeysTab },
  { path: 'connections', title: 'Connected apps', View: ConnectionsTab },
  { path: 'activity', title: 'Activity', View: ToolUsageTab },
  { path: 'analyst', title: 'Analyst', View: AnalystTab }
];

const AccountPage: React.FC = () => {
  const { '*': section } = useParams();
  const sectionPath = section?.toLowerCase().replace(/\/+$/, '');
  const active = sections.find(({ path }) => path === sectionPath);
  usePageTitle(active ? `${active.title} · Visin Account` : 'Visin Account');
  return (
    <Routes>
      <Route path="" element={<Navigate to="profile" replace />} />
      {sections.map(({ path, View }) => (
        <Route key={path} path={path} element={<View />} />
      ))}
    </Routes>
  );
};

export default AccountPage;
