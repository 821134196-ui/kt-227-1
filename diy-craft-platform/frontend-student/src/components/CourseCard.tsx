import React from 'react';
import { Card, Tag, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import { Course } from '../types';

const { Title, Paragraph } = Typography;

interface CourseCardProps {
  course: Course;
}

const difficultyMap = {
  beginner: { color: 'green', text: '入门' },
  intermediate: { color: 'blue', text: '进阶' },
  advanced: { color: 'red', text: '高级' },
};

const CourseCard: React.FC<CourseCardProps> = ({ course }) => {
  const navigate = useNavigate();
  const difficulty = difficultyMap[course.difficulty];

  const handleClick = () => {
    navigate(`/courses/${course.id}`);
  };

  return (
    <Card
      hoverable
      onClick={handleClick}
      cover={
        <div
          style={{
            height: 160,
            background: '#f0f0f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#999',
          }}
        >
          {course.coverImage ? (
            <img src={course.coverImage} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            '课程封面'
          )}
        </div>
      }
      style={{ width: '100%' }}
    >
      <Card.Meta
        title={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Title level={5} style={{ margin: 0 }}>{course.title}</Title>
            <Tag color={difficulty.color}>{difficulty.text}</Tag>
          </div>
        }
        description={
          <div>
            <Paragraph ellipsis={{ rows: 2 }} style={{ marginBottom: 8 }}>
              {course.description}
            </Paragraph>
            <div style={{ color: '#ff4d4f', fontWeight: 'bold', fontSize: 18 }}>
              ¥{course.price}
            </div>
          </div>
        }
      />
    </Card>
  );
};

export default CourseCard;
