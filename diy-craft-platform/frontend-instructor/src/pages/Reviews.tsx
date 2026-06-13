import React from 'react';
import { Typography, Card, List, Avatar, Rate, Select, Space } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { Review } from '../types';

const { Title } = Typography;

const Reviews: React.FC = () => {
  const mockReviews: Review[] = [
    { id: 1, courseId: 1, course: { id: 1, title: '手工陶艺入门课程', difficulty: 'beginner', price: 299, status: 'published', totalEnrollments: 0 }, userId: 1, user: { id: 1, username: '学员A', email: 'a@test.com', role: 'student', nickname: '小明' }, rating: 5, content: '老师非常耐心，讲解详细，第一次做陶艺就做出了满意的作品！强烈推荐！', createdAt: '2024-01-10 15:30:00' },
    { id: 2, courseId: 1, course: { id: 1, title: '手工陶艺入门课程', difficulty: 'beginner', price: 299, status: 'published', totalEnrollments: 0 }, userId: 2, user: { id: 2, username: '学员B', email: 'b@test.com', role: 'student', nickname: '小红' }, rating: 4, content: '课程内容很棒，教室环境也很好，唯一的小遗憾是时间有点短。', createdAt: '2024-01-08 11:20:00' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>学员评价</Title>
        <Space>
          <Select placeholder="选择课程" style={{ width: 200 }} allowClear>
            <Select.Option value={1}>手工陶艺入门课程</Select.Option>
            <Select.Option value={2}>创意编织工作坊</Select.Option>
          </Select>
          <Select placeholder="评分筛选" style={{ width: 150 }} allowClear>
            <Select.Option value={5}>5星</Select.Option>
            <Select.Option value={4}>4星及以上</Select.Option>
            <Select.Option value={3}>3星及以上</Select.Option>
          </Select>
        </Space>
      </div>
      <Card>
        <List
          itemLayout="horizontal"
          dataSource={mockReviews}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta
                avatar={<Avatar icon={<UserOutlined />} />}
                title={
                  <Space>
                    <span>{item.user?.nickname}</span>
                    <Rate disabled allowHalf value={item.rating} />
                    <span style={{ color: '#999' }}>{item.createdAt}</span>
                  </Space>
                }
                description={
                  <div>
                    <p style={{ color: '#666' }}>{item.course?.title}</p>
                    <p>{item.content}</p>
                  </div>
                }
              />
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default Reviews;
