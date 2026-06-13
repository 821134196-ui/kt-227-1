import React, { useState } from 'react';
import { Layout, Typography, Row, Col, Select, Input, Space } from 'antd';
import CourseCard from '../components/CourseCard';
import Pagination from '../components/Pagination';
import { Course, CourseCategory } from '../types';

const { Header, Content, Footer } = Layout;
const { Title } = Typography;
const { Search } = Input;

const CourseList: React.FC = () => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [total] = useState(24);

  const categories: CourseCategory[] = [
    { id: 1, name: '陶艺' },
    { id: 2, name: '编织' },
    { id: 3, name: '皮革' },
  ];

  const mockCourses: Course[] = Array.from({ length: 6 }, (_, i) => ({
    id: i + 1,
    title: `课程 ${i + 1}`,
    description: '这是一门精彩的手工课程',
    difficulty: (['beginner', 'intermediate', 'advanced'] as const)[i % 3],
    price: 99 + i * 50,
    status: 'published',
  }));

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 24px' }}>
        <Title level={3} style={{ margin: 0, color: '#1677ff', lineHeight: '64px' }}>DIY 手工平台</Title>
      </Header>
      <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <Space wrap>
              <Search placeholder="搜索课程" style={{ width: 300 }} allowClear />
              <Select placeholder="选择分类" style={{ width: 200 }} allowClear>
                {categories.map((cat) => (
                  <Select.Option key={cat.id} value={cat.id}>{cat.name}</Select.Option>
                ))}
              </Select>
              <Select placeholder="难度等级" style={{ width: 200 }} allowClear>
                <Select.Option value="beginner">入门</Select.Option>
                <Select.Option value="intermediate">进阶</Select.Option>
                <Select.Option value="advanced">高级</Select.Option>
              </Select>
            </Space>

            <Row gutter={[24, 24]}>
              {mockCourses.map((course) => (
                <Col xs={24} sm={12} md={8} lg={6} key={course.id}>
                  <CourseCard course={course} />
                </Col>
              ))}
            </Row>

            <Pagination current={page} pageSize={pageSize} total={total} onChange={(p, ps) => { setPage(p); setPageSize(ps); }} />
          </Space>
        </div>
      </Content>
      <Footer style={{ textAlign: 'center' }}>DIY Craft Platform ©2024</Footer>
    </Layout>
  );
};

export default CourseList;
