"use client";

import Image from 'next/image'
import { cn } from '@/lib/utils';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { vapi } from '@/lib/vapi.sdk';
import { interviewer } from "@/constants"
import { createFeedBack } from '@/lib/actions/general.action';
import UserAvatar from './UserAvatar';
import { toast } from 'sonner';
import InterviewerRobot from '@/components/InterviewerRobot';
import type { RobotMood } from '@/components/Robot3D';

interface AgentProps {
    userName: string;
    userId: string;
    interviewId?: string;
    type: string;
    questions?: string[];
    role?: string;
    level?: string;
    techstack?: string[];
    interviewType?: string;
}

enum CallStatus {
    CONNECTING = 'CONNECTING',
    INACTIVE = 'INACTIVE',
    ACTIVE = 'ACTIVE',
    FINISHED = 'FINISHED',
}

interface SavedMessage {
    role: 'user' | 'system' | 'assistant';
    content: string;
}

const Agent = ({ userName, userId, type, interviewId, questions, role, level, techstack, interviewType }: AgentProps) => {
    const router = useRouter();

    const [isSpeaking, setIsSpeaking] = useState(false);
    const [callStatus, setCallStatus] = useState<CallStatus>(CallStatus.INACTIVE);
    const [messages, setMessages] = useState<SavedMessage[]>([]);

    // Ref to ensure feedback is generated only ONCE per call
    const feedbackGenerated = useRef(false);

    useEffect(() => {
        const onCallStart = () => setCallStatus(CallStatus.ACTIVE);
        const onCallEnd = () => setCallStatus(CallStatus.FINISHED);

        const onMessage = (message: Message) => {
            if (message.type === 'transcript' && message.transcriptType === 'final') {
                const newMessage = { role: message.role, content: message.transcript }
                setMessages((prev) => [...prev, newMessage]);
            }
        }
        const onSpeechStart = () => setIsSpeaking(true);
        const onSpeechEnd = () => setIsSpeaking(false);
        const onError = (error: Error) => {
            console.log('Error', error);
            setCallStatus(CallStatus.INACTIVE);
            setIsSpeaking(false);
            const detail = (error as any)?.errorMsg || (error as any)?.message || (error as any)?.error?.message || 'unknown error';
            toast.error(`Could not connect: ${detail}`);
        };

        vapi.on('call-start', onCallStart);
        vapi.on('call-end', onCallEnd);
        vapi.on('message', onMessage);
        vapi.on('speech-start', onSpeechStart);
        vapi.on('speech-end', onSpeechEnd);
        vapi.on('error', onError);

        return () => {
            vapi.removeListener('call-start', onCallStart);
            vapi.removeListener('call-end', onCallEnd);
            vapi.removeListener('message', onMessage);
            vapi.removeListener('speech-start', onSpeechStart);
            vapi.removeListener('speech-end', onSpeechEnd);
            vapi.removeListener('error', onError);
        }
    }, [])

    const handleGenerateFeedback = async (msgs: SavedMessage[]) => {
        if (feedbackGenerated.current) return;     // prevent duplicate feedback docs
        feedbackGenerated.current = true;

        const { success, feedbackId: id } = await createFeedBack({
            interviewId: interviewId!,
            userId,
            transcript: msgs
        })

        if (success && id) {
            router.push(`/interview/${interviewId}/feedback`);
        } else {
            console.log('error saving feedback');
            router.push('/');
        }
    }

    useEffect(() => {
        if (callStatus !== CallStatus.FINISHED) return;   // only run when finished

        if (type === 'generate') {
            router.push('/')
        } else {
            handleGenerateFeedback(messages);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [callStatus, type])

    const handleCall = async () => {
        if (!window.isSecureContext) {
            toast.error('Microphone needs a secure page. Open http://localhost:3000 instead of the LAN IP address.');
            return;
        }
        setCallStatus(CallStatus.CONNECTING);
        window.setTimeout(() => {
            setCallStatus((current) => {
                if (current === CallStatus.CONNECTING) {
                    toast.error('Connection timed out. Check microphone permission and try again.');
                    return CallStatus.INACTIVE;
                }
                return current;
            });
        }, 20000);

        try {
        if (type === 'generate') {
            if (!process.env.NEXT_PUBLIC_VAPI_SQUAD_ID) {
                setCallStatus(CallStatus.INACTIVE);
                toast.error('Missing NEXT_PUBLIC_VAPI_SQUAD_ID in environment variables.');
                return;
            }
            await vapi.start(process.env.NEXT_PUBLIC_VAPI_SQUAD_ID, {
                variableValues: {
                    username: userName,
                    userid: userId,
                }
            })
        } else {
            let formattedQuestions = '';
            if (questions) {
                formattedQuestions = questions
                    .map((question, index) => `${index + 1}. ${question}`)
                    .join('\n');
            }
            await vapi.start(interviewer, {
                variableValues: {
                    username: userName,
                    role: role ?? 'Software Developer',
                    level: level ?? 'junior',
                    type: interviewType ?? 'mixed',
                    techstack: techstack?.join(', ') ?? 'general software development',
                    questions: formattedQuestions
                }
            })
        }
        } catch (error) {
            console.log('Error starting call', error);
            setCallStatus(CallStatus.INACTIVE);
            setIsSpeaking(false);
            const detail = (error as any)?.errorMsg || (error as any)?.message || 'unknown error';
            toast.error(`Could not start the call: ${detail}`);
        }
    }

    const handleDisconnect = async () => {
        setCallStatus(CallStatus.FINISHED);
        vapi.stop();
    }

    const latestMessage = messages[messages.length - 1]?.content;
    const isCallInactiveOrFinished = callStatus === CallStatus.INACTIVE || callStatus === CallStatus.FINISHED;

    // what the 3D robot should be doing
    const mood: RobotMood =
        callStatus === CallStatus.CONNECTING
            ? 'connecting'
            : callStatus === CallStatus.ACTIVE
                ? (isSpeaking ? 'speaking' : 'listening')
                : 'idle';

    return (
        <>
            <div className="call-view liquid-call">
                <div className="card-interviewer liquid-call__robot">
                    <span className={`liquid-call__status liquid-call__status--${mood}`}>
                        {callStatus === CallStatus.CONNECTING
                            ? 'Connecting…'
                            : callStatus === CallStatus.ACTIVE
                                ? (isSpeaking ? 'AI is speaking' : 'Listening to you')
                                : 'Ready when you are'}
                    </span>
                    <div className="h-[260px] w-full max-w-[260px]">
                        <InterviewerRobot greeting={userName}
                            mood={mood}
                            waveKey={callStatus === CallStatus.ACTIVE ? 1 : 0}
                            className="h-full w-full"
                            fallback={
                                <div className="avatar">
                                    <Image src="/ai-avatar.png" alt="vapi" width={65} height={54} className="object-cover" />
                                    {isSpeaking && <span className="animate-speak" />}
                                </div>
                            }
                        />
                    </div>
                    <h3>AI Interviewer</h3>
                    <div className={`liquid-call__wave ${isSpeaking ? 'is-speaking' : ''}`} aria-hidden="true">
                        <span /><span /><span /><span /><span /><span /><span />
                    </div>
                </div>
                <div className="card-border liquid-call__user">
                    <div className="card-content">
                        <UserAvatar name={userName} size={120} />
                        <h3>{userName}</h3>
                    </div>
                </div>
            </div>

            {messages.length > 0 && (
                <div className="transcript-border liquid-transcript">
                    <div className="transcript">
                        <p key={latestMessage} className={cn('transition-opacity duration-500 opacity-0', 'animate-fadeIn opacity-100')}>
                            {latestMessage}
                        </p>
                    </div>
                </div>
            )}

            <div className="w-full flex justify-center">
                {callStatus !== CallStatus.ACTIVE ? (
                    <button className="relative btn-call liquid-call__start" onClick={handleCall}>
                        <span className={cn('absolute animate-ping rounded-full opacity-75', callStatus !== CallStatus.CONNECTING && 'hidden')} />
                        <span>
                            {isCallInactiveOrFinished ? 'Start interview' : 'Connecting…'}
                        </span>
                    </button>
                ) : (
                    <button className="btn-disconnect liquid-call__end" onClick={handleDisconnect}>
                        End interview
                    </button>
                )}
            </div>
        </>
    )
}

export default Agent