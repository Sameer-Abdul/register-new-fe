// ✅ FIXED version for src/app/api/assignments/analyze/[id]/route.ts
// Compatible with Next.js 16 (Turbopack) + TypeScript strict mode
// Fixes: "Return statement not allowed here" + "params Promise<{id:string}> mismatch"

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { sql } from '@vercel/postgres';
import { Buffer } from 'buffer';

type Assignment = {
  id: number;
  file_data: { type: string; data: number[] } | null;
  context: string;
  rating: number | null;
  user_email: string;
};

// Helper to parse PDF buffer using pdf-parse
const parsePdf = async (buffer: Uint8Array): Promise<string> => {
  try {
    // @ts-ignore - pdf-parse types are not perfect
    const pdfParse = (await import('pdf-parse')).default;
    const data = await pdfParse(buffer);
    return data.text;
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to parse PDF');
  }
};

// Helper to make HTTP requests to Ollama
const analyzeWithOllama = async (prompt: string) => {
  try {
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3',
        prompt,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Ollama API error:', error);
    throw new Error('Failed to analyze with Ollama');
  }
};

const getAssignment = async (id: string) => {
  const assignmentResult = await sql`
    SELECT a.*, r.email as user_email 
    FROM assignments a
    JOIN register r ON a.register_id = r.id
    WHERE a.id = ${id}
  `;

  if (!assignmentResult.rows.length) {
    throw new Error('Assignment not found');
  }

  return assignmentResult.rows[0] as Assignment;
};

const isUserAdmin = async (email: string) => {
  const userResult = await sql`
    SELECT is_admin FROM register WHERE email = ${email}
  `;

  return userResult.rows[0]?.is_admin as boolean;
};

const updateAssignmentRating = async (id: string, rating: number) => {
  await sql`
    UPDATE assignments 
    SET rating = ${rating}
    WHERE id = ${id}
  `;
};

export async function POST(req: NextRequest, context: any) {
  // Normalize params (Next 15+ sometimes gives Promise<{id:string}>)
  const rawParams = context?.params;
  const params = rawParams && typeof rawParams.then === 'function' ? await rawParams : rawParams;
  const id = params?.id;

  if (!id) {
    return NextResponse.json({ error: 'Missing assignment id' }, { status: 400 });
  }

  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user is admin
    if (!(await isUserAdmin(session.user.email))) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Get assignment data with user email
    const assignment = await getAssignment(id);

    if (!assignment.file_data) {
      return NextResponse.json(
        { error: 'No file data available for analysis' },
        { status: 400 }
      );
    }

    // Convert file_data to Uint8Array and parse PDF
    let pdfText;
    try {
      // Convert the number array to Uint8Array for pdf-parse
      const fileBuffer = new Uint8Array(assignment.file_data.data);
      pdfText = await parsePdf(fileBuffer);
    } catch (error) {
      console.error('Error parsing PDF:', error);
      return NextResponse.json(
        { error: 'Failed to parse PDF file' },
        { status: 400 }
      );
    }

    // Prepare prompt for Ollama
    const prompt = `
      You are an evaluator AI.
      Compare the following PDF content with the given context.
      Context: "${assignment.context || 'No context provided'}"
      Content: "${pdfText.slice(0, 2000)}"
      
      Respond with only a number from 0 to 100 representing how closely the content matches the context.
      Consider:
      - Relevance to the context
      - Depth of content
      - Quality of information
      - Originality
      
      Return ONLY the number, no other text.
    `;

    // Call Ollama API
    const ollamaResponse = await analyzeWithOllama(prompt);

    // Extract numeric rating from response (0-100)
    const matchStr = ollamaResponse.response?.trim() || '';
    const match = parseFloat(matchStr);

    if (isNaN(match)) {
      console.error('Failed to parse AI response as number:', matchStr);
      return NextResponse.json({
        error: 'AI failed to calculate score',
        rawResponse: matchStr
      }, { status: 500 });
    }

    if (match < 40) {
      return NextResponse.json({
        error: 'Assignment matter does not match with selected context',
        score: match
      }, { status: 422 });
    }

    const rating = Math.min(10, Math.round((match / 100) * 10));

    // Update assignment with new rating
    await updateAssignmentRating(id, rating);

    return NextResponse.json({
      success: true,
      rating,
      score: match // 0-100 score for reference
    }, { status: 200 });

  } catch (error: unknown) {
    console.error('Error in AI analysis:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return NextResponse.json(
      { 
        error: 'Failed to perform AI analysis',
        details: errorMessage 
      },
      { status: 500 }
    );
  }
}
