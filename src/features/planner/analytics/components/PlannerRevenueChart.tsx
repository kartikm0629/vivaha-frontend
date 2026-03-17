 'use client'
 import { useEffect, useRef } from 'react'
 import { Chart, type ChartConfiguration } from 'chart.js/auto'
 
 type RevenuePoint = { month: string; amount: number }
 
 export function PlannerRevenueChart({ data }: { data: RevenuePoint[] }) {
   const canvasRef = useRef<HTMLCanvasElement | null>(null)
   const chartRef = useRef<Chart | null>(null)
 
   useEffect(() => {
     const canvas = canvasRef.current
     if (!canvas || !data?.length) return
 
     if (chartRef.current) {
       chartRef.current.destroy()
       chartRef.current = null
     }
 
     const ctx = canvas.getContext('2d')
     if (!ctx) return
 
     const config: ChartConfiguration<'bar', number[], string> = {
       type: 'bar',
       data: {
         labels: data.map(d => d.month),
         datasets: [{
           data: data.map(d => d.amount),
           backgroundColor: 'rgba(29,111,164,0.7)',
           borderRadius: 5,
           borderSkipped: false,
         }],
       },
       options: {
         responsive: true,
         maintainAspectRatio: false,
         plugins: { legend: { display: false } },
         scales: {
           x: {
             grid: { display: false },
             ticks: { font: { size: 11, family: 'Jost, system-ui' }, color: '#767672' },
           },
           y: {
             grid: { color: 'rgba(0,0,0,0.05)' },
             ticks: {
               font: { size: 11, family: 'Jost, system-ui' }, color: '#767672',
               callback: (v) =>
                 typeof v === 'number' && v >= 100000 ? `₹${(v / 100000).toFixed(0)}L` : `₹${(Number(v) / 1000).toFixed(0)}K`,
             },
           },
         },
       },
     }
 
     chartRef.current = new Chart(ctx, config)
 
     return () => {
       if (chartRef.current) {
         chartRef.current.destroy()
         chartRef.current = null
       }
     }
   }, [data])
 
   return <canvas ref={canvasRef} />
 }
