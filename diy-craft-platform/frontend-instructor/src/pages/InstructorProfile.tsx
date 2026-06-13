import React from 'react';
import { Typography, Card, Form, Input, Button, Upload, Space, Avatar, message, Select } from 'antd';
import { UserOutlined, PlusOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;
const { TextArea } = Input;

const InstructorProfile: React.FC = () => {
  const [form] = Form.useForm();

  const handleSubmit = (values: any) => {
    console.log('更新个人主页:', values);
    message.success('个人主页更新成功');
  };

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>讲师主页编辑</Title>
      <Row gutter={24}>
        <Col xs={24} md={8}>
          <Card style={{ textAlign: 'center' }}>
            <Avatar size={120} icon={<UserOutlined />} style={{ marginBottom: 16 }} />
            <Title level={4} style={{ margin: 0 }}>张老师</Title>
            <Paragraph type="secondary">资深手工艺术导师</Paragraph>
            <Upload showUploadList={false}>
              <Button icon={<PlusOutlined />}>更换头像</Button>
            </Upload>
          </Card>
        </Col>
        <Col xs={24} md={16}>
          <Card>
            <Form form={form} layout="vertical" onFinish={handleSubmit} initialValues={{
              nickname: '张老师',
              bio: '拥有10年手工艺术教学经验，擅长陶艺、编织等多种手工技艺。',
              specialties: ['陶艺', '编织'],
              phone: '13800138000',
              email: 'teacher@example.com',
            }}>
              <Form.Item name="nickname" label="昵称/讲师名称" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
              <Form.Item name="bio" label="个人简介">
                <TextArea rows={4} />
              </Form.Item>
              <Form.Item name="specialties" label="擅长领域">
                <Select mode="tags" placeholder="输入擅长领域后回车确认" />
              </Form.Item>
              <Form.Item name="phone" label="联系电话">
                <Input />
              </Form.Item>
              <Form.Item name="email" label="邮箱">
                <Input />
              </Form.Item>
              <Form.Item>
                <Space>
                  <Button type="primary" htmlType="submit">保存修改</Button>
                  <Button htmlType="reset">重置</Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default InstructorProfile;
