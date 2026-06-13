import React from 'react';
import { Layout, Typography, Form, Input, Upload, Button, Select, Card, Space, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Header, Content, Footer } = Layout;
const { Title } = Typography;
const { TextArea } = Input;

const ArtworkUpload: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const handleSubmit = (values: any) => {
    console.log('上传作品:', values);
    message.success('作品提交成功，等待审核');
    navigate('/artworks');
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 24px' }}>
        <Title level={3} style={{ margin: 0, color: '#1677ff', lineHeight: '64px' }}>DIY 手工平台</Title>
      </Header>
      <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <Title level={3}>上传作品</Title>
          <Card>
            <Form form={form} layout="vertical" onFinish={handleSubmit}>
              <Form.Item name="title" label="作品标题" rules={[{ required: true, message: '请输入作品标题' }]}>
                <Input placeholder="请输入作品标题" />
              </Form.Item>

              <Form.Item name="description" label="作品描述">
                <TextArea rows={4} placeholder="描述你的创作过程和灵感..." />
              </Form.Item>

              <Form.Item name="courseId" label="关联课程">
                <Select placeholder="选择关联的课程（可选）" allowClear>
                  <Select.Option value={1}>手工陶艺入门课程</Select.Option>
                  <Select.Option value={2}>创意编织工作坊</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item name="tags" label="标签">
                <Select mode="tags" placeholder="添加标签" />
              </Form.Item>

              <Form.Item name="images" label="作品图片" rules={[{ required: true, message: '请上传作品图片' }]}>
                <Upload
                  listType="picture-card"
                  multiple
                  beforeUpload={() => false}
                >
                  <div>
                    <PlusOutlined />
                    <div style={{ marginTop: 8 }}>上传</div>
                  </div>
                </Upload>
              </Form.Item>

              <Form.Item>
                <Space>
                  <Button type="primary" htmlType="submit">
                    提交审核
                  </Button>
                  <Button onClick={() => navigate(-1)}>取消</Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </div>
      </Content>
      <Footer style={{ textAlign: 'center' }}>DIY Craft Platform ©2024</Footer>
    </Layout>
  );
};

export default ArtworkUpload;
