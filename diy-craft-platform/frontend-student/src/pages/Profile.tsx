import React from 'react';
import { Layout, Typography, Form, Input, Button, Avatar, Card, Divider, Space, Tabs } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Header, Content, Footer } = Layout;
const { Title } = Typography;

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const handleUpdateProfile = (values: any) => {
    console.log('更新资料:', values);
  };

  const handleChangePassword = (values: any) => {
    console.log('修改密码:', values);
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 24px' }}>
        <Title level={3} style={{ margin: 0, color: '#1677ff', lineHeight: '64px' }}>DIY 手工平台</Title>
      </Header>
      <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <Card>
            <Space align="center" style={{ marginBottom: 24 }}>
              <Avatar size={80} icon={<UserOutlined />} />
              <div>
                <Title level={3} style={{ margin: 0 }}>学员小明</Title>
                <p style={{ color: '#666', margin: 0 }}>ID: 10086 | 注册于 2023-01-01</p>
              </div>
            </Space>

            <Divider />

            <Tabs
              items={[
                {
                  key: 'profile',
                  label: '个人资料',
                  children: (
                    <Form form={form} layout="vertical" onFinish={handleUpdateProfile} initialValues={{ nickname: '小明', phone: '13800138000', email: 'xiaoming@example.com' }}>
                      <Form.Item name="nickname" label="昵称">
                        <Input />
                      </Form.Item>
                      <Form.Item name="phone" label="手机号">
                        <Input />
                      </Form.Item>
                      <Form.Item name="email" label="邮箱">
                        <Input />
                      </Form.Item>
                      <Form.Item>
                        <Space>
                          <Button type="primary" htmlType="submit">保存修改</Button>
                        </Space>
                      </Form.Item>
                    </Form>
                  ),
                },
                {
                  key: 'password',
                  label: '修改密码',
                  children: (
                    <Form layout="vertical" onFinish={handleChangePassword}>
                      <Form.Item name="oldPassword" label="当前密码" rules={[{ required: true }]}>
                        <Input.Password />
                      </Form.Item>
                      <Form.Item name="newPassword" label="新密码" rules={[{ required: true }]}>
                        <Input.Password />
                      </Form.Item>
                      <Form.Item name="confirmPassword" label="确认新密码" rules={[{ required: true }]}>
                        <Input.Password />
                      </Form.Item>
                      <Form.Item>
                        <Button type="primary" htmlType="submit">修改密码</Button>
                      </Form.Item>
                    </Form>
                  ),
                },
                {
                  key: 'orders',
                  label: '我的订单',
                  children: <Button type="link" onClick={() => navigate('/orders')}>查看全部订单</Button>,
                },
                {
                  key: 'courses',
                  label: '我的课程',
                  children: <Button type="link" onClick={() => navigate('/enrollments')}>查看我的课程</Button>,
                },
              ]}
            />
          </Card>
        </div>
      </Content>
      <Footer style={{ textAlign: 'center' }}>DIY Craft Platform ©2024</Footer>
    </Layout>
  );
};

export default Profile;
