import React, { useState } from 'react';
import { Layout, Menu, Avatar, Dropdown, Typography } from 'antd';
import {
  DashboardOutlined,
  UserOutlined,
  BookOutlined,
  CalendarOutlined,
  ShoppingOutlined,
  FileTextOutlined,
  PictureOutlined,
  BarChartOutlined,
  LogoutOutlined,
  AppstoreOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';

const { Header, Sider, Content, Footer } = Layout;
const { Title } = Typography;

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { key: '/dashboard', icon: <DashboardOutlined />, label: '数据大盘' },
    { key: '/users', icon: <UserOutlined />, label: '用户管理' },
    { key: '/courses', icon: <BookOutlined />, label: '课程管理' },
    { key: '/schedules', icon: <CalendarOutlined />, label: '排期管理' },
    { key: '/materials', icon: <ShoppingOutlined />, label: '材料包管理' },
    { key: '/orders', icon: <FileTextOutlined />, label: '订单管理' },
    { key: '/artworks', icon: <PictureOutlined />, label: '作品管理' },
    {
      key: 'statistics',
      icon: <BarChartOutlined />,
      label: '数据统计',
      children: [
        { key: '/statistics/course', icon: <AppstoreOutlined />, label: '课程统计' },
        { key: '/statistics/material', icon: <AppstoreOutlined />, label: '材料统计' },
        { key: '/statistics/revenue', icon: <AppstoreOutlined />, label: '收入统计' },
        { key: '/statistics/user', icon: <AppstoreOutlined />, label: '用户统计' },
      ],
    },
  ];

  const userMenuItems = [
    { key: 'profile', icon: <UserOutlined />, label: '个人设置' },
    { type: 'divider' as const },
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录' },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const handleUserMenuClick = ({ key }: { key: string }) => {
    if (key === 'logout') {
      navigate('/login');
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', padding: 16 }}>
          {!collapsed && <Title level={4} style={{ color: '#fff', margin: 0 }}>管理后台</Title>}
          {collapsed && <Title level={4} style={{ color: '#fff', margin: 0 }}>ADM</Title>}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          defaultOpenKeys={['statistics']}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
          <Dropdown
            menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
            placement="bottomRight"
          >
            <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Avatar icon={<UserOutlined />} />
              <span>管理员</span>
            </div>
          </Dropdown>
        </Header>
        <Content style={{ margin: '16px' }}>
          <div style={{ padding: 24, minHeight: 360, background: '#fff', borderRadius: 8 }}>
            <Outlet />
          </div>
        </Content>
        <Footer style={{ textAlign: 'center' }}>DIY Craft Platform Admin ©2024</Footer>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
