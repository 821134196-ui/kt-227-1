import React from 'react';
import { Layout, Typography, Row, Col, Descriptions, Tag, Button, Divider, List } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import ScheduleCalendar from '../components/ScheduleCalendar';
import { Course, CourseSchedule, MaterialPackage } from '../types';

const { Header, Content, Footer } = Layout;
const { Title, Paragraph } = Typography;

const difficultyMap = {
  beginner: { color: 'green', text: '入门' },
  intermediate: { color: 'blue', text: '进阶' },
  advanced: { color: 'red', text: '高级' },
};

const CourseDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const course: Course = {
    id: Number(id),
    title: '手工陶艺入门课程',
    description: '本课程适合零基础学员，从陶艺基础知识开始，循序渐进地学习手工捏塑、盘条、泥板等技法，最终完成属于自己的陶艺作品。',
    difficulty: 'beginner',
    price: 299,
    duration: 120,
    status: 'published',
  };

  const schedules: CourseSchedule[] = [
    { id: 1, courseId: course.id, startTime: '2024-01-15 14:00:00', endTime: '2024-01-15 16:00:00', capacity: 10, enrolledCount: 6, status: 'available' },
    { id: 2, courseId: course.id, startTime: '2024-01-20 10:00:00', endTime: '2024-01-20 12:00:00', capacity: 10, enrolledCount: 10, status: 'full' },
  ];

  const relatedMaterials: MaterialPackage[] = [
    { id: 1, name: '陶艺基础材料包', description: '包含陶土、工具套装', price: 99, status: 'active' },
    { id: 2, name: '陶艺釉料套装', description: '多种颜色釉料', price: 69, status: 'active' },
  ];

  const difficulty = difficultyMap[course.difficulty];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 24px' }}>
        <Title level={3} style={{ margin: 0, color: '#1677ff', lineHeight: '64px' }}>DIY 手工平台</Title>
      </Header>
      <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Row gutter={[32, 24]}>
            <Col xs={24} lg={14}>
              <div style={{ background: '#f0f0f0', height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', fontSize: 24, marginBottom: 24 }}>
                课程封面图
              </div>
              <Title level={3}>{course.title}</Title>
              <Tag color={difficulty.color}>{difficulty.text}</Tag>
              <Divider />
              <Title level={4}>课程介绍</Title>
              <Paragraph>{course.description}</Paragraph>
              <Divider />
              <ScheduleCalendar schedules={schedules} />
            </Col>
            <Col xs={24} lg={10}>
              <div style={{ background: '#fff', padding: 24, borderRadius: 8, position: 'sticky', top: 24 }}>
                <Descriptions column={1} size="large">
                  <Descriptions.Item label="价格">
                    <span style={{ color: '#ff4d4f', fontSize: 32, fontWeight: 'bold' }}>¥{course.price}</span>
                  </Descriptions.Item>
                  <Descriptions.Item label="时长">{course.duration} 分钟</Descriptions.Item>
                </Descriptions>
                <Button type="primary" size="large" block style={{ marginTop: 16 }} onClick={() => navigate(`/order/create?courseId=${course.id}`)}>
                  立即报名
                </Button>

                <Divider />
                <Title level={5}>关联材料包</Title>
                <List
                  dataSource={relatedMaterials}
                  renderItem={(item) => (
                    <List.Item
                      actions={[<Button type="link" onClick={() => navigate(`/materials/${item.id}`)}>查看</Button>]}
                    >
                      <List.Item.Meta title={item.name} description={`¥${item.price}`} />
                    </List.Item>
                  )}
                />
              </div>
            </Col>
          </Row>
        </div>
      </Content>
      <Footer style={{ textAlign: 'center' }}>DIY Craft Platform ©2024</Footer>
    </Layout>
  );
};

export default CourseDetail;
