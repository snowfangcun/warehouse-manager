import { useEffect, useMemo } from 'react'
import { Card, Row, Col, Statistic, Table, Tag, Timeline } from 'antd'
import {
  StockOutlined,
  ShoppingCartOutlined,
  WalletOutlined,
  WarningOutlined,
} from '@ant-design/icons'
import { useGoodsStore } from '../../stores/goodsStore'
import { useWarehouseStore } from '../../stores/warehouseStore'
import { useOrderStore } from '../../stores/orderStore'
import { useInventoryStore } from '../../stores/inventoryStore'

const LOW_STOCK_THRESHOLD = 10

export default function Dashboard() {
  const { loadGoods, goodsList } = useGoodsStore()
  const { loadWarehouses, warehouses, loadLocations, locations } = useWarehouseStore()
  const { loadInboundOrders, inboundOrders, loadOutboundOrders, outboundOrders } = useOrderStore()
  const { loadInventory, inventoryList } = useInventoryStore()

  useEffect(() => {
    loadGoods()
    loadWarehouses()
    loadLocations()
    loadInboundOrders()
    loadOutboundOrders()
    loadInventory()
  }, [])

  const totalGoodsTypes = goodsList.length

  const totalInventoryQuantity = useMemo(
    () => inventoryList.reduce((sum, item) => sum + item.quantity, 0),
    [inventoryList]
  )

  const totalWarehouses = warehouses.length

  const lowStockCount = useMemo(
    () => inventoryList.filter((item) => item.quantity <= LOW_STOCK_THRESHOLD).length,
    [inventoryList]
  )

  const getGoodsName = (goodsId: string) => {
    const goods = goodsList.find((g) => g.id === goodsId)
    return goods ? goods.name : '-'
  }

  const getLocationCode = (locationId: string) => {
    const location = locations.find((l) => l.id === locationId)
    return location ? location.code : '-'
  }

  const getWarehouseName = (locationId: string) => {
    const location = locations.find((l) => l.id === locationId)
    if (!location) return '-'
    const warehouse = warehouses.find((w) => w.id === location.warehouseId)
    return warehouse ? warehouse.name : '-'
  }

  const timelineItems = useMemo(() => {
    const inboundMapped = inboundOrders.map((order) => ({
      ...order,
      type: '入库' as const,
    }))
    const outboundMapped = outboundOrders.map((order) => ({
      ...order,
      type: '出库' as const,
    }))
    return [...inboundMapped, ...outboundMapped]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
  }, [inboundOrders, outboundOrders])

  const inventoryTableData = useMemo(
    () =>
      inventoryList.map((item) => ({
        key: item.id,
        goodsName: getGoodsName(item.goodsId),
        location: `${getWarehouseName(item.locationId)} - ${getLocationCode(item.locationId)}`,
        quantity: item.quantity,
        batchNo: item.batchNo,
      })),
    [inventoryList, goodsList, locations, warehouses]
  )

  const columns = [
    {
      title: '货物名称',
      dataIndex: 'goodsName',
      key: 'goodsName',
    },
    {
      title: '库位',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      render: (quantity: number) => (
        <span style={{ color: quantity <= LOW_STOCK_THRESHOLD ? '#ff4d4f' : undefined }}>
          {quantity}
        </span>
      ),
    },
    {
      title: '批次',
      dataIndex: 'batchNo',
      key: 'batchNo',
    },
  ]

  return (
    <div style={{ padding: 24 }}>
      <Row gutter={[16, 16]}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总货物种类"
              value={totalGoodsTypes}
              prefix={<StockOutlined />}
              valueStyle={{ color: '#1677ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="库存总量"
              value={totalInventoryQuantity}
              prefix={<ShoppingCartOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总仓库数"
              value={totalWarehouses}
              prefix={<WalletOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="低库存预警"
              value={lowStockCount}
              prefix={<WarningOutlined />}
              valueStyle={{ color: lowStockCount > 0 ? '#ff4d4f' : '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={8}>
          <Card title="出入库动态">
            <Timeline
              items={timelineItems.map((item) => ({
                color: item.type === '入库' ? '#52c41a' : '#1677ff',
                children: (
                  <div>
                    <Tag color={item.type === '入库' ? 'green' : 'blue'}>{item.type}</Tag>
                    <span style={{ fontSize: 13 }}>{item.orderNo}</span>
                    <div style={{ fontSize: 12, color: '#999', marginTop: 2 }}>
                      {item.createdAt}
                    </div>
                  </div>
                ),
              }))}
            />
          </Card>
        </Col>
        <Col span={16}>
          <Card title="库存分布">
            <Table dataSource={inventoryTableData} columns={columns} pagination={false} size="small" />
          </Card>
        </Col>
      </Row>
    </div>
  )
}