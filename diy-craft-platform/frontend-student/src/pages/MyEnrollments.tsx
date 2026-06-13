import React from 'react';
import { Layout, Typography, List, Tag, Button, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import { Enrollment } from '../types';

const { Header, Content, Footer } = Layout;
const { Title, Paragraph } = Typography;

const statusMap = {
  enrolled: { color: 'green', text: '进行中' },
  completed: { color: 'blue', text: '已完成' },
  cancelled: { color: 'default', text: '已取消' },
};

const MyEnrollments: React.FC = () => {
  const navigate = useNavigate();

  const mockEnrollments: Enrollment[] = [
    { id: 1, userId: 1, courseId: 1, scheduleId: 1, status: 'enrolled', enrolledAt: '2024-01-01' },
    { id: 2, userId: 1, courseId: 2, scheduleId: 2, status: 'completed', enrolledAt: '2023-12-01' },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 24px' }}>
        <Title level={3} style={{ margin: 0, color: '#1677ff', lineHeight: '64px' }}>DIY 手工平台</Title>
      </Header>
      <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Title level={3}>我的课程</Title>
          <List
            itemLayout="vertical"
            size="large"
            dataSource={mockEnrollments}
            renderItem={(item) => {
              const status = statusMap[item.status];
              return (
                <List.Item
                  key={item.id}
                  actions={[
                    <Space key="actions">
                      {item.status === 'enrolled' && (
                        <>
                          <Button type="primary" onClick={() => navigate(`/artwork/upload?courseId=${item.courseId}`)}>
                            上传作品
                          </Button>
                          <Button>课程详情</Button>
                        </>
                      )}
                      {item.status === 'completed' && <Button>评价</Button>}
                    </Space>,
                  ]}
                  extra={
                    <div style={{ width: 200, height: 120, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
                      课程封面
                    </div>
                  }
                >
                  <List.Item.Meta
                    title={
                      <div>
                        <Title level={4} style={{ display: 'inline', marginRight: 12 }}>
                          手工陶艺入门课程
                        </Title>
                        <Tag color={status.color}>{status.text}</Tag>
                      </div>
                    }
                    description={`报名时间：${item.enrolledAt} | 上课时间：2024-01-15 14:00`}
                  />
                  <Paragraph>本课程适合零基础学员，从陶艺基础知识开始学习。</Paragraph>
                </List.Item>
              );
            }}
          />
        </div>
      </Content>
      <Footer style={{ textAlign: 'center' }}>DIY Craft Platform ©2024</Footer>
    </Layout>
  );
};

export default MyEnrollments;
