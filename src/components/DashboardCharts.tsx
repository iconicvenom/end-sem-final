import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, Sector
} from 'recharts';
import type { ISSPosition } from '../hooks/useISSData';
import type { NewsArticle } from '../hooks/useNewsData';
import { useState } from 'react';

interface ChartsProps {
  positions: ISSPosition[];
  newsArticles: NewsArticle[];
  onPieClick: (category: string | null) => void;
}

const COLORS = ['#22d3ee', '#0ea5e9', '#6366f1', '#a855f7'];

const renderActiveShape = (props: any) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, value } = props;
  return (
    <g>
      <text x={cx} y={cy} dy={-10} textAnchor="middle" fill={fill} style={{ fontSize: '12px', fontWeight: 'bold' }}>{payload.name}</text>
      <text x={cx} y={cy} dy={10} textAnchor="middle" fill="#94a3b8" style={{ fontSize: '10px' }}>{value} articles</text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 6}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
    </g>
  );
};

export const DashboardCharts = ({ positions, newsArticles, onPieClick }: ChartsProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const PieAny = Pie as any;

  const speedData = positions.map(p => ({
    time: new Date(p.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    speed: Math.round(p.speed)
  }));

  const newsCategories = newsArticles.reduce((acc: any, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {});

  const pieData = Object.keys(newsCategories).map(cat => ({
    name: cat.toUpperCase(),
    value: newsCategories[cat]
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
      <div className="glass-card p-5 cyber-border flex flex-col">
        <h3 className="text-sm font-orbitron text-cyber-cyan mb-4 flex items-center gap-2">
          <span className="w-2 h-2 bg-cyber-cyan rounded-full animate-pulse"></span>
          VELOCITY TREND (KM/H)
        </h3>
        <div className="flex-1 min-h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={speedData}>
              <defs>
                <linearGradient id="colorSpeed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
              <XAxis 
                dataKey="time" 
                stroke="#64748b" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
              />
              <YAxis 
                stroke="#64748b" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
                domain={['auto', 'auto']}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                itemStyle={{ color: '#22d3ee', fontWeight: 'bold' }}
              />
              <Area 
                type="monotone" 
                dataKey="speed" 
                stroke="#22d3ee" 
                fillOpacity={1} 
                fill="url(#colorSpeed)" 
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card p-5 cyber-border flex flex-col">
        <h3 className="text-sm font-orbitron text-cyber-cyan mb-4 flex items-center gap-2">
          <span className="w-2 h-2 bg-cyber-cyan rounded-full animate-pulse"></span>
          INTEL DISTRIBUTION
        </h3>
        <div className="flex-1 min-h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <PieAny
                activeIndex={activeIndex}
                activeShape={renderActiveShape}
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                onMouseEnter={(_: any, index: number) => setActiveIndex(index)}
                onClick={(data: any) => data && data.name && onPieClick(data.name.toLowerCase())}
                style={{ cursor: 'pointer' }}
              >
                {pieData.map((_: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </PieAny>
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <p className="text-[10px] text-gray-500 text-center italic">Click a sector to filter news feed</p>
      </div>
    </div>
  );
};
