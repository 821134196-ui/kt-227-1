import React from 'react';
import { Card, Typography, Badge } from 'antd';
import { useNavigate } from 'react-router-dom';
import { MaterialPackage } from '../types';

const { Title, Paragraph } = Typography;

interface MaterialCardProps {
  material: MaterialPackage;
}

const MaterialCard: React.FC<MaterialCardProps> = ({ material }) => {
  const navigate = useNavigate();
  const totalStock = material.skus?.reduce((sum, sku) => sum + sku.stock, 0) || 0;

  const handleClick = () => {
    navigate(`/materials/${material.id}`);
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
          {material.coverImage ? (
            <img src={material.coverImage} alt={material.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            '材料包图片'
          )}
        </div>
      }
    >
      <Badge.Ribbon text={totalStock > 0 ? '有货' : '缺货'} color={totalStock > 0 ? 'green' : 'red'}>
        <Card.Meta
          title={<Title level={5} style={{ margin: 0 }}>{material.name}</Title>}
          description={
            <div>
              <Paragraph ellipsis={{ rows: 2 }} style={{ marginBottom: 8 }}>
                {material.description}
              </Paragraph>
              <div style={{ color: '#ff4d4f', fontWeight: 'bold', fontSize: 18 }}>
                ¥{material.price}
              </div>
            </div>
          }
        />
      </Badge.Ribbon>
    </Card>
  );
};

export default MaterialCard;
